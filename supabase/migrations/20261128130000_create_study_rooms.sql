-- StudyCircle: çalışma lobileri, üyelik, çalışma oturumları ve çalışma/mola aralıkları
--
-- Ön koşul: 20261128120000_create_profiles.sql uygulanmış olmalı.
--
-- Güvenlik modeli
-- * İstemci tablolara yalnızca SELECT yapabilir (RLS ile süzülür).
-- * Tüm yazma işlemleri aşağıdaki RPC fonksiyonlarıyla yapılır (security definer).
--   Kapasite, davet kodu, tek aktif lobi kuralı ve kurucu ataması sunucuda uygulanır.
-- * Zaman damgaları yalnızca sunucuda (now()) üretilir; süreler sunucuda hesaplanır.
-- * Davet kodları ve bağlantı sinyalleri Data API'ye açık olmayan "private" şemada tutulur.
--
-- Zaman sınırları (prototip için kabul edildi)
-- * İstemci her 30 sn'de bir bağlantı sinyali (heartbeat) gönderir.
-- * Çalışma oturumu: 150 sn sinyal gelmezse SON SİNYAL ANINDA "interrupted" olarak kapatılır.
--   Bağlantısız geçen süre çalışma süresine eklenmez.
-- * Lobi üyeliği: 10 dk sinyal gelmezse son sinyal anında sonlandırılır (kapasite boşalır).
-- * Son üye ayrılınca lobi kapanır.
--
-- Eşzamanlılık ve kilit sırası
-- * Bir kullanıcının durumunu değiştiren her işlem önce o kullanıcının kilidini alır
--   (transaction sonuna kadar geçerli advisory lock). Böylece aynı kullanıcının farklı
--   sekmelerden gelen işlemleri sırayla çalışır: lobiden ayrıldıktan sonra başka sekmeden
--   oturum açılamaz, süre iki kez kaydedilemez.
-- * Kilit sırası her zaman: kullanıcı kilidi → lobi satırı (rooms FOR UPDATE) → oturum satırı.
--   Lobi satırını kilitlemiş bir işlem hiçbir kullanıcı kilidini beklemez.
-- * Başka kullanıcıların kopmuş oturumları temizlenirken HİÇBİR kilit beklenmez:
--   kullanıcı kilidi pg_try_advisory_xact_lock, lobi satırı FOR UPDATE SKIP LOCKED ile alınır;
--   alınamazsa o kullanıcı bu turda atlanır (bir sonraki RPC veya zamanlanmış temizlikte kapanır).
--   Kilit alındıktan sonra durum güncel verilerle yeniden kontrol edilir.
-- * Kalan teorik risk: iki kullanıcının da 10 dk'dan uzun süre kopuk kalıp, aynı anda
--   birbirlerinin eski lobisine katılmaya çalışması. PostgreSQL bu durumda kilitlenmeyi
--   algılayıp isteklerden birini hata ile sonlandırır; veri tutarlılığı bozulmaz.

-- 0) Özel şema ---------------------------------------------------------------

create schema if not exists private;
revoke all on schema private from public, anon;
-- RLS ve Realtime politikalarında kullanılan yardımcı fonksiyonlar için gerekli.
grant usage on schema private to authenticated;

-- 1) Tablolar ----------------------------------------------------------------

create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  topic text not null,
  description text,
  capacity smallint not null,
  visibility text not null,
  created_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  constraint rooms_name_length check (char_length(btrim(name)) between 3 and 60),
  constraint rooms_topic_length check (char_length(btrim(topic)) between 2 and 60),
  constraint rooms_description_length check (description is null or char_length(description) <= 300),
  constraint rooms_capacity_range check (capacity between 2 and 20),
  constraint rooms_visibility_values check (visibility in ('public', 'private'))
);

create index if not exists rooms_public_open_idx
  on public.rooms (created_at desc)
  where visibility = 'public' and closed_at is null;

comment on table public.rooms is 'Çalışma lobileri. Lobi son üye ayrılınca closed_at ile kapanır; silinmez.';

create table if not exists private.room_invites (
  room_id uuid primary key references public.rooms (id) on delete cascade,
  code text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.room_members (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  constraint room_members_role_values check (role in ('owner', 'member')),
  constraint room_members_left_after_join check (left_at is null or left_at >= joined_at)
);

-- Tek aktif lobi kuralı: bir kullanıcının aynı anda yalnızca bir açık üyeliği olabilir.
create unique index if not exists room_members_one_active_room
  on public.room_members (user_id)
  where left_at is null;

create index if not exists room_members_room_active_idx
  on public.room_members (room_id)
  where left_at is null;

create index if not exists room_members_user_idx
  on public.room_members (user_id, joined_at desc);

comment on table public.room_members is 'Lobi üyelik geçmişi. left_at boşsa üyelik aktiftir.';

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  room_id uuid not null references public.rooms (id) on delete cascade,
  status text not null default 'active',
  current_kind text,
  current_started_at timestamptz,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  -- Oturum kapanırken sunucu tarafından aralıklardan hesaplanır.
  focus_seconds integer not null default 0,
  break_seconds integer not null default 0,
  constraint study_sessions_status_values check (status in ('active', 'completed', 'interrupted')),
  constraint study_sessions_kind_values check (current_kind in ('focus', 'break')),
  constraint study_sessions_state check (
    (status = 'active' and ended_at is null and current_kind is not null and current_started_at is not null)
    or (status <> 'active' and ended_at is not null and current_kind is null and current_started_at is null)
  ),
  constraint study_sessions_end_after_start check (ended_at is null or ended_at >= started_at),
  constraint study_sessions_seconds_positive check (focus_seconds >= 0 and break_seconds >= 0)
);

-- Aynı hesap birden fazla sekmede açılsa bile yalnızca bir aktif oturum olabilir.
create unique index if not exists study_sessions_one_active
  on public.study_sessions (user_id)
  where status = 'active';

create index if not exists study_sessions_room_active_idx
  on public.study_sessions (room_id)
  where status = 'active';

create index if not exists study_sessions_user_started_idx
  on public.study_sessions (user_id, started_at desc);

comment on table public.study_sessions is 'Çalışma oturumları. Süreler study_intervals üzerinden sunucuda hesaplanır.';

create table if not exists public.study_intervals (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.study_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  room_id uuid not null references public.rooms (id) on delete cascade,
  kind text not null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  constraint study_intervals_kind_values check (kind in ('focus', 'break')),
  constraint study_intervals_end_after_start check (ended_at is null or ended_at >= started_at)
);

-- Bir oturumda aynı anda yalnızca bir açık aralık olabilir.
create unique index if not exists study_intervals_one_open
  on public.study_intervals (session_id)
  where ended_at is null;

create index if not exists study_intervals_user_started_idx
  on public.study_intervals (user_id, started_at);

comment on table public.study_intervals is 'Çalışma (focus) ve mola (break) aralıkları, UTC. İstatistiklerin kaynağıdır.';

create table if not exists private.heartbeats (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  last_seen_at timestamptz not null default now()
);

-- 2) Yardımcı fonksiyonlar (private şema) -----------------------------------

create or replace function private.require_uid()
returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception using errcode = 'P0001', message = 'not_authenticated';
  end if;
  return v_uid;
end;
$$;

-- Kullanıcı kilidi (transaction sonunda otomatik bırakılır). 7301: StudyCircle kullanıcı kilitleri.
create or replace function private.lock_user(p_uid uuid)
returns void
language sql
set search_path = ''
as $$
  select pg_advisory_xact_lock(7301, hashtext(p_uid::text));
$$;

-- Beklemeden kilit dener; kullanıcı başka bir işlemdeyse false döner.
create or replace function private.try_lock_user(p_uid uuid)
returns boolean
language sql
set search_path = ''
as $$
  select pg_try_advisory_xact_lock(7301, hashtext(p_uid::text));
$$;

-- Çağıran bu lobinin aktif üyesi mi? (RLS politikalarında kullanılır)
create or replace function private.is_active_member(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.room_members as m
    where m.room_id = p_room_id
      and m.user_id = (select auth.uid())
      and m.left_at is null
  );
$$;

-- Çağıran bu lobide hiç bulundu mu? (Kendi lobi geçmişini görebilmesi için)
create or replace function private.has_room_membership(p_room_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.room_members as m
    where m.room_id = p_room_id
      and m.user_id = (select auth.uid())
  );
$$;

-- Realtime kanal adı "room:<lobi-id>" biçimindeyse ve çağıran aktif üyeyse true.
create or replace function private.can_access_room_topic(p_topic text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_topic is null
    or p_topic !~ '^room:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;
  return private.is_active_member(substr(p_topic, 6)::uuid);
end;
$$;

-- 12 karakterlik rastgele davet kodu (48 bit; gen_random_uuid kriptografik rastgelelik kullanır).
create or replace function private.new_invite_code()
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_code text;
begin
  loop
    v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
    exit when not exists (select 1 from private.room_invites where code = v_code);
  end loop;
  return v_code;
end;
$$;

-- Kullanıcı kilidi tutulurken çağrılır.
create or replace function private.touch_heartbeat(p_uid uuid)
returns void
language sql
set search_path = ''
as $$
  insert into private.heartbeats (user_id, last_seen_at)
  values (p_uid, now())
  on conflict (user_id) do update set last_seen_at = excluded.last_seen_at;
$$;

-- Oturumu kapatır: açık aralığı p_end anında bitirir, süreleri aralıklardan hesaplar.
-- Oturum sahibinin kullanıcı kilidi tutulurken çağrılır. Zaten kapalıysa hiçbir şey yapmaz.
create or replace function private.finalize_session(p_session_id uuid, p_end timestamptz, p_status text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  perform 1 from public.study_sessions where id = p_session_id and status = 'active' for update;
  if not found then
    return;
  end if;

  update public.study_intervals
  set ended_at = greatest(started_at, p_end)
  where session_id = p_session_id
    and ended_at is null;

  update public.study_sessions as s
  set status = p_status,
      ended_at = greatest(s.started_at, p_end),
      current_kind = null,
      current_started_at = null,
      focus_seconds = coalesce((
        select floor(sum(extract(epoch from (i.ended_at - i.started_at))))::integer
        from public.study_intervals as i
        where i.session_id = s.id and i.kind = 'focus'
      ), 0),
      break_seconds = coalesce((
        select floor(sum(extract(epoch from (i.ended_at - i.started_at))))::integer
        from public.study_intervals as i
        where i.session_id = s.id and i.kind = 'break'
      ), 0)
  where s.id = p_session_id
    and s.status = 'active';
end;
$$;

-- Üyeliği sonlandırır; aktif oturumu kapatır; lobide kimse kalmadıysa lobiyi kapatır.
-- Üyenin kullanıcı kilidi tutulurken çağrılır. Kilit sırası: kullanıcı → lobi satırı.
-- p_wait = false (zamanlanmış/başkası adına temizlik): lobi satırı meşgulse beklemeden
-- false döner; böylece temizlik hiçbir kilidi beklemez ve kilitlenme zinciri oluşturamaz.
create or replace function private.remove_member(
  p_member_id bigint,
  p_at timestamptz,
  p_session_status text,
  p_wait boolean
)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_member public.room_members%rowtype;
  v_session_id uuid;
begin
  select * into v_member
  from public.room_members
  where id = p_member_id and left_at is null;

  if not found then
    return false;
  end if;

  -- Eşzamanlı katılma ve lobi kapatma ile çakışmaması için lobi satırı kilitlenir.
  if p_wait then
    perform 1 from public.rooms where id = v_member.room_id for update;
  else
    perform 1 from public.rooms where id = v_member.room_id for update skip locked;
    if not found then
      return false;
    end if;
  end if;

  for v_session_id in
    select id from public.study_sessions
    where user_id = v_member.user_id and status = 'active'
  loop
    perform private.finalize_session(v_session_id, p_at, p_session_status);
  end loop;

  update public.room_members
  set left_at = greatest(joined_at, p_at)
  where id = p_member_id and left_at is null;

  if not exists (
    select 1 from public.room_members
    where room_id = v_member.room_id and left_at is null
  ) then
    update public.rooms
    set closed_at = now()
    where id = v_member.room_id and closed_at is null;
  end if;

  return true;
end;
$$;

-- Kullanıcının kopmuş oturumunu ve üyeliğini GÜNCEL verilerle kontrol edip kapatır.
-- Kullanıcı kilidi tutulurken çağrılır; heartbeat yalnızca bu kilit altında güncellendiği için
-- okunan son görülme zamanı kesinleşmiştir.
-- p_wait: kullanıcının kendi işleminde true, başkası adına temizlikte false (bkz. remove_member).
create or replace function private.expire_user_if_stale(p_uid uuid, p_wait boolean)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_last_seen timestamptz;
  v_session_id uuid;
  v_session_started timestamptz;
  v_member_id bigint;
  v_member_joined timestamptz;
begin
  select last_seen_at into v_last_seen from private.heartbeats where user_id = p_uid;

  select id, started_at into v_session_id, v_session_started
  from public.study_sessions
  where user_id = p_uid and status = 'active';

  if v_session_id is not null
    and coalesce(v_last_seen, v_session_started) < now() - interval '150 seconds' then
    -- Son sinyal anında kapatılır: bağlantısız geçen süre çalışmaya eklenmez.
    perform private.finalize_session(v_session_id, coalesce(v_last_seen, v_session_started), 'interrupted');
  end if;

  select id, joined_at into v_member_id, v_member_joined
  from public.room_members
  where user_id = p_uid and left_at is null;

  if v_member_id is not null
    and coalesce(v_last_seen, v_member_joined) < now() - interval '10 minutes' then
    perform private.remove_member(v_member_id, coalesce(v_last_seen, v_member_joined), 'interrupted', p_wait);
  end if;
end;
$$;

-- Zaman aşımına uğramış kullanıcıları temizler (p_room_id null ise tüm lobiler).
-- Başka kullanıcıların kilidi beklenmez; kilit alınamazsa o kullanıcı bu turda atlanır
-- (o an işlem yapan kullanıcı zaten bağlıdır). Kilit alınınca durum yeniden kontrol edilir.
create or replace function private.cleanup_stale_users(p_room_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_uid uuid;
begin
  for v_uid in
    select distinct candidates.user_id
    from (
      select s.user_id
      from public.study_sessions as s
      left join private.heartbeats as h on h.user_id = s.user_id
      where s.status = 'active'
        and (p_room_id is null or s.room_id = p_room_id)
        and coalesce(h.last_seen_at, s.started_at) < now() - interval '150 seconds'
      union
      select m.user_id
      from public.room_members as m
      left join private.heartbeats as h on h.user_id = m.user_id
      where m.left_at is null
        and (p_room_id is null or m.room_id = p_room_id)
        and coalesce(h.last_seen_at, m.joined_at) < now() - interval '10 minutes'
    ) as candidates
    order by 1
  loop
    if private.try_lock_user(v_uid) then
      perform private.expire_user_if_stale(v_uid, false);
    end if;
  end loop;
end;
$$;

-- Zamanlanmış temizlik (pg_cron) için: tüm lobilerde zaman aşımına uğramış kullanıcılar.
create or replace function private.cleanup_stale_all()
returns void
language sql
set search_path = ''
as $$
  select private.cleanup_stale_users(null);
$$;

-- Kullanıcının güncel lobi/oturum durumu (istemciye döndürülür).
create or replace function private.my_state(p_uid uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'room_id', (
      select m.room_id from public.room_members as m
      where m.user_id = p_uid and m.left_at is null
    ),
    'status', coalesce(s.current_kind, 'idle'),
    'status_since', s.current_started_at,
    'session_id', s.id,
    'session_started_at', s.started_at,
    'last_session_status', (
      select ls.status from public.study_sessions as ls
      where ls.user_id = p_uid and ls.status <> 'active'
      order by ls.ended_at desc
      limit 1
    ),
    'server_now', now()
  )
  from (select 1) as one
  left join public.study_sessions as s
    on s.user_id = p_uid and s.status = 'active';
$$;

create or replace function private.room_json(p_room_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', r.id,
    'name', r.name,
    'topic', r.topic,
    'description', r.description,
    'capacity', r.capacity,
    'visibility', r.visibility,
    'created_by', r.created_by,
    'owner_display_name', p.display_name,
    'owner_username', p.username
  )
  from public.rooms as r
  join public.profiles as p on p.id = r.created_by
  where r.id = p_room_id;
$$;

-- Katılma işleminin ortak kısmı. Çağıranın kullanıcı kilidi tutulurken ve
-- kendi zaman aşımı kontrolü yapılmışken çağrılır.
create or replace function private.join_room_internal(p_room_id uuid, p_uid uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_room public.rooms%rowtype;
  v_count integer;
begin
  -- Lobideki kopmuş üyeler temizlenir (kapasite doğru hesaplansın). Lobi kilidinden ÖNCE yapılır.
  perform private.cleanup_stale_users(p_room_id);

  -- Lobi satırı kilitlenir: aynı lobiye eşzamanlı katılımlar sırayla işlenir, kapasite aşılamaz.
  select * into v_room from public.rooms where id = p_room_id for update;

  if not found then
    raise exception using errcode = 'P0001', message = 'room_not_found';
  end if;
  if v_room.closed_at is not null then
    raise exception using errcode = 'P0001', message = 'room_closed';
  end if;

  -- Zaten bu lobinin üyesiyse işlem tekrarlanmış sayılır.
  if exists (
    select 1 from public.room_members
    where room_id = p_room_id and user_id = p_uid and left_at is null
  ) then
    perform private.touch_heartbeat(p_uid);
    return;
  end if;

  if exists (select 1 from public.room_members where user_id = p_uid and left_at is null) then
    raise exception using errcode = 'P0001', message = 'already_in_room';
  end if;

  select count(*) into v_count
  from public.room_members
  where room_id = p_room_id and left_at is null;

  if v_count >= v_room.capacity then
    raise exception using errcode = 'P0001', message = 'room_full';
  end if;

  insert into public.room_members (room_id, user_id, role)
  values (p_room_id, p_uid, 'member');

  perform private.touch_heartbeat(p_uid);
end;
$$;

-- Bu migration'da oluşturulan private fonksiyonlar API rollerine kapatılır.
-- Yalnızca RLS/Realtime politikalarının ihtiyaç duyduğu üç fonksiyon authenticated'a açılır.
revoke all on function private.require_uid() from public, anon, authenticated;
revoke all on function private.lock_user(uuid) from public, anon, authenticated;
revoke all on function private.try_lock_user(uuid) from public, anon, authenticated;
revoke all on function private.is_active_member(uuid) from public, anon, authenticated;
revoke all on function private.has_room_membership(uuid) from public, anon, authenticated;
revoke all on function private.can_access_room_topic(text) from public, anon, authenticated;
revoke all on function private.new_invite_code() from public, anon, authenticated;
revoke all on function private.touch_heartbeat(uuid) from public, anon, authenticated;
revoke all on function private.finalize_session(uuid, timestamptz, text) from public, anon, authenticated;
revoke all on function private.remove_member(bigint, timestamptz, text, boolean) from public, anon, authenticated;
revoke all on function private.expire_user_if_stale(uuid, boolean) from public, anon, authenticated;
revoke all on function private.cleanup_stale_users(uuid) from public, anon, authenticated;
revoke all on function private.cleanup_stale_all() from public, anon, authenticated;
revoke all on function private.my_state(uuid) from public, anon, authenticated;
revoke all on function private.room_json(uuid) from public, anon, authenticated;
revoke all on function private.join_room_internal(uuid, uuid) from public, anon, authenticated;

grant execute on function private.is_active_member(uuid) to authenticated;
grant execute on function private.has_room_membership(uuid) to authenticated;
grant execute on function private.can_access_room_topic(text) to authenticated;

-- 3) İstemcinin çağırdığı RPC fonksiyonları ------------------------------------
-- Ortak kalıp: kullanıcı kilidi → kendi zaman aşımı kontrolü → işlem.

create or replace function public.create_room(
  p_name text,
  p_topic text,
  p_description text,
  p_capacity integer,
  p_visibility text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_room_id uuid;
  v_code text;
begin
  perform private.lock_user(v_uid);
  perform private.expire_user_if_stale(v_uid, true);

  if exists (select 1 from public.room_members where user_id = v_uid and left_at is null) then
    raise exception using errcode = 'P0001', message = 'already_in_room';
  end if;

  if p_visibility is null or p_visibility not in ('public', 'private')
    or p_capacity is null or p_capacity < 2 or p_capacity > 20 then
    raise exception using errcode = 'P0001', message = 'invalid_input';
  end if;

  -- Kurucu her zaman çağıran kullanıcıdır; istemci başka bir kurucu belirleyemez.
  insert into public.rooms (name, topic, description, capacity, visibility, created_by)
  values (
    btrim(p_name),
    btrim(p_topic),
    nullif(btrim(coalesce(p_description, '')), ''),
    p_capacity,
    p_visibility,
    v_uid
  )
  returning id into v_room_id;

  if p_visibility = 'private' then
    v_code := private.new_invite_code();
    insert into private.room_invites (room_id, code) values (v_room_id, v_code);
  end if;

  insert into public.room_members (room_id, user_id, role)
  values (v_room_id, v_uid, 'owner');

  perform private.touch_heartbeat(v_uid);

  return jsonb_build_object('room_id', v_room_id, 'invite_code', v_code);
end;
$$;

create or replace function public.list_public_rooms(p_search text default null)
returns table (
  id uuid,
  name text,
  topic text,
  description text,
  capacity smallint,
  member_count integer,
  owner_display_name text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pattern text;
begin
  perform private.require_uid();
  -- Üye sayılarının doğru görünmesi için kopmuş kullanıcılar temizlenir (kilit beklenmez).
  perform private.cleanup_stale_users(null);

  v_pattern := nullif(btrim(coalesce(p_search, '')), '');
  if v_pattern is not null then
    v_pattern := '%' || replace(replace(replace(left(v_pattern, 60), '\', '\\'), '%', '\%'), '_', '\_') || '%';
  end if;

  return query
  select
    r.id,
    r.name,
    r.topic,
    r.description,
    r.capacity,
    (select count(*)::integer from public.room_members as m
      where m.room_id = r.id and m.left_at is null),
    p.display_name,
    r.created_at
  from public.rooms as r
  join public.profiles as p on p.id = r.created_by
  where r.visibility = 'public'
    and r.closed_at is null
    and (v_pattern is null or r.name ilike v_pattern or r.topic ilike v_pattern)
  order by 6 desc, 8 desc
  limit 50;
end;
$$;

create or replace function public.join_public_room(p_room_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
begin
  -- Özel lobilerin varlığı açığa çıkarılmaz.
  if not exists (select 1 from public.rooms where id = p_room_id and visibility = 'public') then
    raise exception using errcode = 'P0001', message = 'room_not_found';
  end if;

  perform private.lock_user(v_uid);
  perform private.expire_user_if_stale(v_uid, true);
  perform private.join_room_internal(p_room_id, v_uid);
  return jsonb_build_object('room_id', p_room_id);
end;
$$;

create or replace function public.join_room_with_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  v_room_id uuid;
begin
  select room_id into v_room_id from private.room_invites where code = v_code;

  if v_room_id is null then
    raise exception using errcode = 'P0001', message = 'invalid_invite';
  end if;

  perform private.lock_user(v_uid);
  perform private.expire_user_if_stale(v_uid, true);
  perform private.join_room_internal(v_room_id, v_uid);
  return jsonb_build_object('room_id', v_room_id);
end;
$$;

create or replace function public.leave_room()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_member_id bigint;
begin
  perform private.lock_user(v_uid);
  -- Bağlantısı kopmuş kullanıcının oturumu önce SON SİNYAL ANINDA kapatılır;
  -- böylece bağlantısız geçen süre ayrılma anına kadar çalışmaya eklenmez.
  perform private.expire_user_if_stale(v_uid, true);

  select id into v_member_id
  from public.room_members
  where user_id = v_uid and left_at is null;

  if v_member_id is not null then
    perform private.remove_member(v_member_id, now(), 'completed', true);
  end if;

  return private.my_state(v_uid);
end;
$$;

create or replace function public.get_room_invite_code(p_room_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code text;
begin
  perform private.require_uid();

  -- Davet kodunu yalnızca lobinin aktif üyeleri görebilir.
  if not private.is_active_member(p_room_id) then
    raise exception using errcode = 'P0001', message = 'not_member';
  end if;

  select code into v_code from private.room_invites where room_id = p_room_id;
  return v_code;
end;
$$;

create or replace function public.get_my_room()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_room_id uuid;
begin
  perform private.lock_user(v_uid);
  perform private.expire_user_if_stale(v_uid, true);

  select room_id into v_room_id
  from public.room_members
  where user_id = v_uid and left_at is null;

  return jsonb_build_object(
    'room', case when v_room_id is null then null else private.room_json(v_room_id) end,
    'my_state', private.my_state(v_uid)
  );
end;
$$;

-- Lobi ekranı için aktif üyelerin durumu. Yalnızca aktif üyeler çağırabilir.
-- today_focus_seconds: p_day_start'tan itibaren 24 saatteki TAMAMLANMIŞ çalışma aralıkları.
-- Açık çalışma aralığının süresini istemci status_since ve last_seen_at üzerinden ekler.
create or replace function public.get_room_state(p_room_id uuid, p_day_start timestamptz)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_day_start timestamptz;
  v_members jsonb;
begin
  -- Kilit beklenmez (try-lock); okuma işlemi başka kullanıcıların işlemlerini engellemez.
  perform private.cleanup_stale_users(p_room_id);

  if not private.is_active_member(p_room_id) then
    raise exception using errcode = 'P0001', message = 'not_member';
  end if;

  v_day_start := case
    when p_day_start between now() - interval '36 hours' and now() + interval '36 hours' then p_day_start
    else date_trunc('day', now())
  end;

  select coalesce(jsonb_agg(jsonb_build_object(
      'user_id', m.user_id,
      'display_name', p.display_name,
      'username', p.username,
      'role', m.role,
      'joined_at', m.joined_at,
      'status', coalesce(s.current_kind, 'idle'),
      'status_since', s.current_started_at,
      'last_seen_at', h.last_seen_at,
      'today_focus_seconds', coalesce((
        select floor(sum(extract(epoch from (
          least(i.ended_at, v_day_start + interval '1 day') - greatest(i.started_at, v_day_start)
        ))))::integer
        from public.study_intervals as i
        where i.user_id = m.user_id
          and i.kind = 'focus'
          and i.ended_at is not null
          and i.ended_at > v_day_start
          and i.started_at < v_day_start + interval '1 day'
      ), 0)
    ) order by m.joined_at), '[]'::jsonb)
  into v_members
  from public.room_members as m
  join public.profiles as p on p.id = m.user_id
  left join public.study_sessions as s on s.user_id = m.user_id and s.status = 'active'
  left join private.heartbeats as h on h.user_id = m.user_id
  where m.room_id = p_room_id
    and m.left_at is null;

  return jsonb_build_object(
    'server_now', now(),
    'day_start', v_day_start,
    'room', private.room_json(p_room_id),
    'members', v_members,
    'my_state', private.my_state(v_uid)
  );
end;
$$;

-- Çalışmaya başla veya moladan çalışmaya dön.
create or replace function public.start_focus()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_room_id uuid;
  v_session public.study_sessions%rowtype;
begin
  perform private.lock_user(v_uid);
  perform private.expire_user_if_stale(v_uid, true);

  -- Üyelik kilit altında kontrol edilir: başka sekmeden lobiden ayrıldıysa oturum açılamaz.
  select room_id into v_room_id
  from public.room_members
  where user_id = v_uid and left_at is null;

  if v_room_id is null then
    raise exception using errcode = 'P0001', message = 'not_member';
  end if;

  perform private.touch_heartbeat(v_uid);

  select * into v_session
  from public.study_sessions
  where user_id = v_uid and status = 'active'
  for update;

  -- Güvenlik ağı: aktif oturum başka bir lobiye aitse kapatılır.
  if found and v_session.room_id <> v_room_id then
    perform private.finalize_session(v_session.id, now(), 'completed');
    v_session := null;
  end if;

  if v_session.id is null then
    insert into public.study_sessions (user_id, room_id, current_kind, current_started_at)
    values (v_uid, v_room_id, 'focus', now())
    returning * into v_session;

    insert into public.study_intervals (session_id, user_id, room_id, kind)
    values (v_session.id, v_uid, v_room_id, 'focus');
  elsif v_session.current_kind = 'break' then
    update public.study_intervals
    set ended_at = now()
    where session_id = v_session.id and ended_at is null;

    insert into public.study_intervals (session_id, user_id, room_id, kind)
    values (v_session.id, v_uid, v_session.room_id, 'focus');

    update public.study_sessions
    set current_kind = 'focus', current_started_at = now()
    where id = v_session.id;
  end if;

  return private.my_state(v_uid);
end;
$$;

-- Molaya geç.
create or replace function public.start_break()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_session public.study_sessions%rowtype;
begin
  perform private.lock_user(v_uid);
  perform private.expire_user_if_stale(v_uid, true);

  if not exists (select 1 from public.room_members where user_id = v_uid and left_at is null) then
    raise exception using errcode = 'P0001', message = 'not_member';
  end if;

  perform private.touch_heartbeat(v_uid);

  select * into v_session
  from public.study_sessions
  where user_id = v_uid and status = 'active'
  for update;

  if not found then
    raise exception using errcode = 'P0001', message = 'no_active_session';
  end if;

  if v_session.current_kind = 'focus' then
    update public.study_intervals
    set ended_at = now()
    where session_id = v_session.id and ended_at is null;

    insert into public.study_intervals (session_id, user_id, room_id, kind)
    values (v_session.id, v_uid, v_session.room_id, 'break');

    update public.study_sessions
    set current_kind = 'break', current_started_at = now()
    where id = v_session.id;
  end if;

  return private.my_state(v_uid);
end;
$$;

-- Çalışma oturumunu bitir (kullanıcı lobide kalır, "Hazırlanıyor" durumuna döner).
create or replace function public.end_session()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_session_id uuid;
begin
  perform private.lock_user(v_uid);
  -- Kopmuş oturum önce son sinyal anında kapatılır; aşağıdaki işlem artık bir şey bulmaz.
  perform private.expire_user_if_stale(v_uid, true);

  select id into v_session_id
  from public.study_sessions
  where user_id = v_uid and status = 'active';

  if v_session_id is not null then
    perform private.finalize_session(v_session_id, now(), 'completed');
  end if;

  return private.my_state(v_uid);
end;
$$;

-- Bağlantı sinyali. Önce kopmuş oturum/üyelik kapatılır, sonra sinyal kaydedilir.
create or replace function public.heartbeat()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_is_member boolean;
begin
  perform private.lock_user(v_uid);
  perform private.expire_user_if_stale(v_uid, true);

  v_is_member := exists (
    select 1 from public.room_members where user_id = v_uid and left_at is null
  );

  if v_is_member then
    perform private.touch_heartbeat(v_uid);
  end if;

  return jsonb_build_object('is_member', v_is_member, 'my_state', private.my_state(v_uid));
end;
$$;

revoke all on function public.create_room(text, text, text, integer, text) from public, anon;
revoke all on function public.list_public_rooms(text) from public, anon;
revoke all on function public.join_public_room(uuid) from public, anon;
revoke all on function public.join_room_with_code(text) from public, anon;
revoke all on function public.leave_room() from public, anon;
revoke all on function public.get_room_invite_code(uuid) from public, anon;
revoke all on function public.get_my_room() from public, anon;
revoke all on function public.get_room_state(uuid, timestamptz) from public, anon;
revoke all on function public.start_focus() from public, anon;
revoke all on function public.start_break() from public, anon;
revoke all on function public.end_session() from public, anon;
revoke all on function public.heartbeat() from public, anon;

grant execute on function public.create_room(text, text, text, integer, text) to authenticated;
grant execute on function public.list_public_rooms(text) to authenticated;
grant execute on function public.join_public_room(uuid) to authenticated;
grant execute on function public.join_room_with_code(text) to authenticated;
grant execute on function public.leave_room() to authenticated;
grant execute on function public.get_room_invite_code(uuid) to authenticated;
grant execute on function public.get_my_room() to authenticated;
grant execute on function public.get_room_state(uuid, timestamptz) to authenticated;
grant execute on function public.start_focus() to authenticated;
grant execute on function public.start_break() to authenticated;
grant execute on function public.end_session() to authenticated;
grant execute on function public.heartbeat() to authenticated;

-- 4) Row Level Security --------------------------------------------------------
-- Kullanıcı kendi geçmişinin tamamını görebilir. Başkalarının yalnızca aynı lobideki
-- AKTİF üyeliklerini ve AKTİF oturumlarını görebilir. Günlük toplamlar get_room_state ile gelir.

alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.study_sessions enable row level security;
alter table public.study_intervals enable row level security;
alter table private.room_invites enable row level security;
alter table private.heartbeats enable row level security;

drop policy if exists "Açık lobiler ve üyesi olunan lobiler görülebilir" on public.rooms;
drop policy if exists "Açık lobiler ve bulunulan lobiler görülebilir" on public.rooms;
create policy "Açık lobiler ve bulunulan lobiler görülebilir"
  on public.rooms
  for select
  to authenticated
  using (visibility = 'public' or private.has_room_membership(id));

drop policy if exists "Kendi üyelikleri ve aynı lobinin üyeleri görülebilir" on public.room_members;
drop policy if exists "Kendi üyelikleri ve aynı lobinin aktif üyeleri görülebilir" on public.room_members;
create policy "Kendi üyelikleri ve aynı lobinin aktif üyeleri görülebilir"
  on public.room_members
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (left_at is null and private.is_active_member(room_id))
  );

drop policy if exists "Kendi oturumları ve aynı lobidekilerin oturumları görülebilir" on public.study_sessions;
drop policy if exists "Kendi oturumları ve aynı lobidekilerin aktif oturumları görülebilir" on public.study_sessions;
create policy "Kendi oturumları ve aynı lobidekilerin aktif oturumları görülebilir"
  on public.study_sessions
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or (status = 'active' and private.is_active_member(room_id))
  );

drop policy if exists "Kullanıcı yalnızca kendi aralıklarını görebilir" on public.study_intervals;
create policy "Kullanıcı yalnızca kendi aralıklarını görebilir"
  on public.study_intervals
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- private.room_invites ve private.heartbeats için politika yoktur: istemci erişemez.
-- INSERT / UPDATE / DELETE politikası hiçbir tabloda yoktur: yazma yalnızca RPC fonksiyonlarıyla.

-- 5) Açık erişim izinleri (otomatik API izinleri kapalı) ---------------------

revoke all on table public.rooms, public.room_members, public.study_sessions, public.study_intervals
  from anon, authenticated;
revoke all on table private.room_invites, private.heartbeats from public, anon, authenticated;

grant usage on schema public to authenticated;
grant select on table public.rooms, public.room_members, public.study_sessions, public.study_intervals
  to authenticated;

notify pgrst, 'reload schema';
