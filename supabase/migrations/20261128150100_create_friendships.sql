-- StudyCircle: arkadaşlık sistemi ve yaklaşık çevrim içi durumu
--
-- Ön koşullar: 20261128130000_create_study_rooms.sql ve 20261128150000_extend_profiles.sql.
--
-- Veri modeli
-- * Tek tablo: public.friendships. Bir kullanıcı çifti için EN FAZLA BİR satır vardır
--   (user_low/user_high: yön bağımsız benzersiz indeks). status: 'pending' | 'accepted'.
--   Reddetme, iptal ve arkadaşlıktan çıkarma satırı siler.
-- * İstemci tabloya doğrudan erişemez (RLS açık, politika ve izin yok). Tüm işlemler
--   security definer RPC'lerle, auth.uid() ile yapılır; istemci başka biri adına işlem yapamaz.
--
-- Eşzamanlılık ve kilit sırası
-- * Aynı çifte ait her işlem çift kilidini alır (advisory lock 7304, transaction sonuna kadar).
--   Karşılıklı ve eşzamanlı istekler sırayla işlenir: ikinci istek, karşı tarafın bekleyen isteğini
--   görür ve onu KABUL EDER; mükerrer satır veya arkadaşlık oluşamaz (benzersiz indeks ayrıca korur).
-- * İstek GÖNDERME, çift kilidinden ÖNCE gönderenin kilidini de alır (advisory lock 7306). Böylece
--   aynı kullanıcının farklı kişilere eşzamanlı istekleri sırayla işlenir; "en fazla 50 bekleyen giden
--   istek" sayımı ve hız sınırı sayacı paralel isteklerle aşılamaz.
-- * Kilit sırası her zaman: gönderen (7306) → çift (7304). Kabul/ret/iptal/silme yalnızca çift kilidini
--   alır ve hiçbir zaman 7306 beklemez. Bir çift kilidini tutan işlem başka hiçbir kilidi beklemediği
--   için döngü (deadlock) oluşamaz: A→B ve B→A eşzamanlı gönderimde ikisi de önce kendi 7306'sını,
--   sonra aynı 7304'ü ister; biri bekler, diğeri bitirince devam eder.
-- * Bu kilitler lobi kilitleriyle (7301, 7303) ve avatar kotası kilidiyle (7305) birlikte alınmaz.
--
-- Hız sınırı: kullanıcı başına 10 dakikada en fazla 10 arkadaşlık isteği ve en fazla 50 bekleyen
-- giden istek. Sayaç kullanıcı başına tek satırdır (private.friend_request_limits); büyümez.
--
-- Çevrim içi durumu (yaklaşık)
-- * Lobideki kullanıcı: mevcut 30 sn'lik lobi heartbeat'i (private.heartbeats).
-- * Lobi dışındaki kullanıcı: uygulama sekmesi görünürken 2 dk'da bir ping_presence()
--   (private.presence). Aynı kullanıcının birden fazla sekmesi olsa da en fazla dakikada bir yazılır.
-- * Arkadaşlara yalnızca durum etiketi gösterilir: 'focus' (Çalışıyor), 'break' (Molada),
--   'online' (Çevrim içi), 'offline' (Çevrim dışı). Son görülme zamanı ve çalışma geçmişi açılmaz.
-- * Lobi heartbeat'i yalnızca kullanıcı bir lobinin aktif üyesiyken hesaba katılır.
-- * Arkadaş yalnızca HERKESE AÇIK bir lobideyse ve lobi bağlantı sinyali tazeyse (150 sn) lobi adı ve
--   doluluk gösterilir; bağlantısı kopmuş (üyeliği henüz 10 dk dolmamış) arkadaş için "Katıl" yoktur.
--   Davetli lobiler, davet kodları ve lobi kimlikleri arkadaşlara gösterilmez; arkadaşlık katılma
--   hakkı vermez.
-- * Bilinçli çıkışta clear_presence çağrılır. Aynı tarayıcıdaki diğer sekmeler de oturumu kaybeder
--   ve sinyal göndermeyi bırakır. Başka bir cihazda açık oturum varsa o cihaz sinyal göndermeye devam
--   eder ve kullanıcı doğru olarak "Çevrim içi" görünür.

-- 1) Tablolar ---------------------------------------------------------------------

create table if not exists public.friendships (
  id bigint generated always as identity primary key,
  requester_id uuid not null references public.profiles (id) on delete cascade,
  addressee_id uuid not null references public.profiles (id) on delete cascade,
  user_low uuid generated always as (least(requester_id, addressee_id)) stored,
  user_high uuid generated always as (greatest(requester_id, addressee_id)) stored,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  constraint friendships_not_self check (requester_id <> addressee_id),
  constraint friendships_status_values check (status in ('pending', 'accepted')),
  constraint friendships_responded check (
    (status = 'pending' and responded_at is null) or (status = 'accepted' and responded_at is not null)
  )
);

-- Bir çift için tek satır (yön fark etmez). user_low = ben aramalarını da karşılar.
create unique index if not exists friendships_pair_key
  on public.friendships (user_low, user_high);

create index if not exists friendships_user_high_idx
  on public.friendships (user_high);

-- Bekleyen giden istek sayısı (sınır kontrolü).
create index if not exists friendships_outgoing_pending_idx
  on public.friendships (requester_id)
  where status = 'pending';

comment on table public.friendships is
  'Arkadaşlık istekleri ve arkadaşlıklar. Çift başına tek satır. Erişim yalnızca RPC ile.';

alter table public.friendships enable row level security;
revoke all on table public.friendships from public, anon, authenticated;

create table if not exists private.friend_request_limits (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  window_started_at timestamptz not null,
  request_count integer not null
);

create table if not exists private.presence (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  last_seen_at timestamptz not null default now()
);

alter table private.friend_request_limits enable row level security;
alter table private.presence enable row level security;
revoke all on table private.friend_request_limits, private.presence from public, anon, authenticated;

-- 2) Yardımcı fonksiyonlar (private) ------------------------------------------------------

create or replace function private.lock_friend_pair(p_a uuid, p_b uuid)
returns void
language sql
set search_path = ''
as $$
  select pg_advisory_xact_lock(7304, hashtext(least(p_a, p_b)::text || greatest(p_a, p_b)::text));
$$;

-- Gönderen kilidi: yalnızca send_friend_request, çift kilidinden ÖNCE alır.
create or replace function private.lock_friend_sender(p_uid uuid)
returns void
language sql
set search_path = ''
as $$
  select pg_advisory_xact_lock(7306, hashtext(p_uid::text));
$$;

-- p_me açısından p_other ile ilişki: 'self' | 'friends' | 'outgoing' | 'incoming' | 'none'.
create or replace function private.friend_relation(p_me uuid, p_other uuid)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when p_me = p_other then 'self'
    when f.id is null then 'none'
    when f.status = 'accepted' then 'friends'
    when f.requester_id = p_me then 'outgoing'
    else 'incoming'
  end
  from (select 1) as one
  left join public.friendships as f
    on f.user_low = least(p_me, p_other) and f.user_high = greatest(p_me, p_other);
$$;

-- Yaklaşık durum. Çalışma/mola yalnızca lobi bağlantı sinyali tazeyse (150 sn) gösterilir.
-- Lobi heartbeat'i yalnızca kullanıcı hâlâ bir lobinin aktif üyesiyse hesaba katılır; böylece
-- lobiden ayrılıp hesaptan çıkan kullanıcı eski heartbeat yüzünden "Çevrim içi" görünmez.
create or replace function private.presence_status(p_uid uuid)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when s.current_kind is not null and h.last_seen_at > now() - interval '150 seconds' then s.current_kind
    when greatest(h.last_seen_at, pr.last_seen_at) > now() - interval '5 minutes' then 'online'
    else 'offline'
  end
  from (select 1) as one
  left join private.heartbeats as h
    on h.user_id = p_uid
    and exists (
      select 1 from public.room_members as m
      where m.user_id = p_uid and m.left_at is null
    )
  left join private.presence as pr on pr.user_id = p_uid
  left join public.study_sessions as s on s.user_id = p_uid and s.status = 'active';
$$;

-- Kullanıcı açık (herkese açık, kapanmamış) bir lobideyse VE lobi bağlantı sinyali tazeyse
-- (150 sn; çalışma oturumu zaman aşımıyla aynı) lobi özeti; değilse null.
-- Tarayıcısını kapatmış bir arkadaşın üyeliği 10 dk dolana kadar sürer; bu süre içinde "Katıl"
-- gösterilmez. Davetli lobiler için hiçbir bilgi dönmez.
create or replace function private.public_room_of(p_uid uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', r.id,
    'name', r.name,
    'topic', r.topic,
    'capacity', r.capacity,
    'member_count', (
      select count(*)::integer from public.room_members as rm
      where rm.room_id = r.id and rm.left_at is null
    )
  )
  from public.room_members as m
  join public.rooms as r on r.id = m.room_id
  join private.heartbeats as h on h.user_id = m.user_id
  where m.user_id = p_uid
    and m.left_at is null
    and h.last_seen_at > now() - interval '150 seconds'
    and r.visibility = 'public'
    and r.closed_at is null;
$$;

-- Bir kullanıcının kart bilgisi (arama, istekler, arkadaş listesi).
create or replace function private.user_card_json(p_me uuid, p_other uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', p.id,
    'username', p.username,
    'display_name', p.display_name,
    'avatar_key', p.avatar_key,
    'avatar_path', p.avatar_path,
    'country_code', p.country_code,
    'relation', private.friend_relation(p_me, p.id)
  )
  from public.profiles as p
  where p.id = p_other;
$$;

revoke all on function private.lock_friend_pair(uuid, uuid) from public, anon, authenticated;
revoke all on function private.lock_friend_sender(uuid) from public, anon, authenticated;
revoke all on function private.friend_relation(uuid, uuid) from public, anon, authenticated;
revoke all on function private.presence_status(uuid) from public, anon, authenticated;
revoke all on function private.public_room_of(uuid) from public, anon, authenticated;
revoke all on function private.user_card_json(uuid, uuid) from public, anon, authenticated;

-- 3) Arama ve profil ---------------------------------------------------------------

-- Kullanıcı adıyla önek araması. En az 2 karakter, en fazla 20 sonuç. Kendin listelenmezsin.
-- NOT: 20 sonuç sınırı yalnızca bu RPC içindir. profiles tablosundaki mevcut SELECT politikası
-- giriş yapmış her kullanıcının profilleri Data API ile doğrudan (sayfalanarak) okumasına izin verir
-- (bkz. 20261128150000_extend_profiles.sql başlığı). Tabloda e-posta veya giriş bilgisi yoktur.
create or replace function public.search_users(p_query text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_query text := lower(ltrim(btrim(coalesce(p_query, '')), '@'));
  v_result jsonb;
begin
  if v_query !~ '^[a-z0-9_]{2,30}$' then
    return '[]'::jsonb;
  end if;

  -- (Takma ad "hits": PL/pgSQL'deki özel FOUND değişkeniyle karışmasın.)
  select coalesce(jsonb_agg(private.user_card_json(v_uid, hits.id) order by hits.exact desc, hits.username), '[]'::jsonb)
  into v_result
  from (
    select p.id, p.username, p.username = v_query as exact
    from public.profiles as p
    -- "_" LIKE içinde joker karakterdir; kaçış uygulanır. Önek araması text_pattern_ops indeksini kullanır.
    where p.username like replace(v_query, '_', '\_') || '%'
      and p.id <> v_uid
    order by (p.username = v_query) desc, p.username
    limit 20
  ) as hits;

  return v_result;
end;
$$;

-- Profil ekranı. E-posta veya giriş bilgisi yoktur. Durum ve açık lobi bilgisi yalnızca
-- arkadaşlara (ve kişinin kendisine) gösterilir.
create or replace function public.get_user_profile(p_user_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_relation text;
  v_profile jsonb;
begin
  v_profile := private.profile_json(p_user_id);
  if v_profile is null then
    raise exception using errcode = 'P0001', message = 'user_not_found';
  end if;

  v_relation := private.friend_relation(v_uid, p_user_id);

  return v_profile || jsonb_build_object(
    'relation', v_relation,
    'presence', case when v_relation in ('friends', 'self') then private.presence_status(p_user_id) end,
    'room', case when v_relation = 'friends' then private.public_room_of(p_user_id) end
  );
end;
$$;

-- 4) Arkadaşlık işlemleri ----------------------------------------------------------------

-- İstek gönder. Karşı tarafın bekleyen isteği varsa doğrudan kabul edilir.
-- Dönen değer: {"relation": "outgoing" | "friends"}.
create or replace function public.send_friend_request(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_row public.friendships%rowtype;
  v_count integer;
begin
  if p_user_id is null or p_user_id = v_uid then
    raise exception using errcode = 'P0001', message = 'cannot_friend_self';
  end if;
  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception using errcode = 'P0001', message = 'user_not_found';
  end if;

  -- Kilit sırası: gönderen (7306) → çift (7304). Sayım ve hız sınırı gönderen kilidi altında.
  perform private.lock_friend_sender(v_uid);
  perform private.lock_friend_pair(v_uid, p_user_id);

  select * into v_row
  from public.friendships
  where user_low = least(v_uid, p_user_id) and user_high = greatest(v_uid, p_user_id);

  if found then
    if v_row.status = 'accepted' then
      raise exception using errcode = 'P0001', message = 'already_friends';
    end if;
    if v_row.requester_id = v_uid then
      raise exception using errcode = 'P0001', message = 'request_already_sent';
    end if;
    -- Karşılıklı istek: karşı tarafın bekleyen isteği kabul edilir.
    update public.friendships
    set status = 'accepted', responded_at = now()
    where id = v_row.id;
    return jsonb_build_object('relation', 'friends');
  end if;

  select count(*) into v_count
  from public.friendships
  where requester_id = v_uid and status = 'pending';
  if v_count >= 50 then
    raise exception using errcode = 'P0001', message = 'too_many_pending';
  end if;

  -- Hız sınırı: 10 dakikada en fazla 10 istek. İşlem hata verirse sayaç da geri alınır.
  insert into private.friend_request_limits as l (user_id, window_started_at, request_count)
  values (v_uid, now(), 1)
  on conflict (user_id) do update
  set window_started_at = case
        when l.window_started_at < now() - interval '10 minutes' then now()
        else l.window_started_at
      end,
      request_count = case
        when l.window_started_at < now() - interval '10 minutes' then 1
        else l.request_count + 1
      end
  returning request_count into v_count;

  if v_count > 10 then
    raise exception using errcode = 'P0001', message = 'friend_rate_limited';
  end if;

  insert into public.friendships (requester_id, addressee_id)
  values (v_uid, p_user_id);

  return jsonb_build_object('relation', 'outgoing');
end;
$$;

-- Gelen isteği kabul et (p_accept = true) veya reddet (false). Yalnızca isteğin alıcısı yapabilir.
create or replace function public.respond_friend_request(p_user_id uuid, p_accept boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_id bigint;
begin
  if p_user_id is null or p_user_id = v_uid then
    raise exception using errcode = 'P0001', message = 'request_not_found';
  end if;

  perform private.lock_friend_pair(v_uid, p_user_id);

  select id into v_id
  from public.friendships
  where user_low = least(v_uid, p_user_id) and user_high = greatest(v_uid, p_user_id)
    and requester_id = p_user_id
    and addressee_id = v_uid
    and status = 'pending';

  if v_id is null then
    raise exception using errcode = 'P0001', message = 'request_not_found';
  end if;

  if coalesce(p_accept, false) then
    update public.friendships set status = 'accepted', responded_at = now() where id = v_id;
    return jsonb_build_object('relation', 'friends');
  end if;

  delete from public.friendships where id = v_id;
  return jsonb_build_object('relation', 'none');
end;
$$;

-- Gönderdiğin bekleyen isteği iptal et.
create or replace function public.cancel_friend_request(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
begin
  if p_user_id is null or p_user_id = v_uid then
    raise exception using errcode = 'P0001', message = 'request_not_found';
  end if;

  perform private.lock_friend_pair(v_uid, p_user_id);

  delete from public.friendships
  where user_low = least(v_uid, p_user_id) and user_high = greatest(v_uid, p_user_id)
    and requester_id = v_uid
    and status = 'pending';

  if not found then
    raise exception using errcode = 'P0001', message = 'request_not_found';
  end if;

  return jsonb_build_object('relation', 'none');
end;
$$;

-- Arkadaşlıktan çıkar (iki taraf da yapabilir).
create or replace function public.remove_friend(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
begin
  if p_user_id is null or p_user_id = v_uid then
    raise exception using errcode = 'P0001', message = 'not_friends';
  end if;

  perform private.lock_friend_pair(v_uid, p_user_id);

  delete from public.friendships
  where user_low = least(v_uid, p_user_id) and user_high = greatest(v_uid, p_user_id)
    and status = 'accepted';

  if not found then
    raise exception using errcode = 'P0001', message = 'not_friends';
  end if;

  return jsonb_build_object('relation', 'none');
end;
$$;

-- Arkadaşlar sayfası için tek toplu sorgu: arkadaşlar (durum + açık lobi), gelen ve giden istekler.
create or replace function public.get_friends_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_friends jsonb;
  v_incoming jsonb;
  v_outgoing jsonb;
begin
  with mine as (
    select
      f.status,
      f.requester_id,
      f.created_at,
      f.responded_at,
      case when f.requester_id = v_uid then f.addressee_id else f.requester_id end as other_id
    from public.friendships as f
    where f.user_low = v_uid or f.user_high = v_uid
  )
  select
    coalesce(jsonb_agg(
      private.user_card_json(v_uid, m.other_id) || jsonb_build_object(
        'presence', private.presence_status(m.other_id),
        'room', private.public_room_of(m.other_id)
      )
      order by p.display_name
    ) filter (where m.status = 'accepted'), '[]'::jsonb),
    coalesce(jsonb_agg(private.user_card_json(v_uid, m.other_id) order by m.created_at desc)
      filter (where m.status = 'pending' and m.requester_id <> v_uid), '[]'::jsonb),
    coalesce(jsonb_agg(private.user_card_json(v_uid, m.other_id) order by m.created_at desc)
      filter (where m.status = 'pending' and m.requester_id = v_uid), '[]'::jsonb)
  into v_friends, v_incoming, v_outgoing
  from mine as m
  join public.profiles as p on p.id = m.other_id;

  return jsonb_build_object(
    'friends', v_friends,
    'incoming', v_incoming,
    'outgoing', v_outgoing
  );
end;
$$;

-- 5) Çevrim içi sinyali (lobi dışında) ----------------------------------------------

-- Aynı kullanıcı için en fazla dakikada bir yazılır (çoklu sekmede gereksiz yazma olmaz).
create or replace function public.ping_presence()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
begin
  insert into private.presence as pr (user_id, last_seen_at)
  values (v_uid, now())
  on conflict (user_id) do update
  set last_seen_at = excluded.last_seen_at
  where pr.last_seen_at < now() - interval '60 seconds';
end;
$$;

-- Bilinçli çıkışta: kullanıcı hemen "Çevrim dışı" görünür (lobi heartbeat'i leave_room ile biter).
create or replace function public.clear_presence()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
begin
  delete from private.presence where user_id = v_uid;
end;
$$;

revoke all on function public.search_users(text) from public, anon;
revoke all on function public.get_user_profile(uuid) from public, anon;
revoke all on function public.send_friend_request(uuid) from public, anon;
revoke all on function public.respond_friend_request(uuid, boolean) from public, anon;
revoke all on function public.cancel_friend_request(uuid) from public, anon;
revoke all on function public.remove_friend(uuid) from public, anon;
revoke all on function public.get_friends_overview() from public, anon;
revoke all on function public.ping_presence() from public, anon;
revoke all on function public.clear_presence() from public, anon;

grant execute on function public.search_users(text) to authenticated;
grant execute on function public.get_user_profile(uuid) to authenticated;
grant execute on function public.send_friend_request(uuid) to authenticated;
grant execute on function public.respond_friend_request(uuid, boolean) to authenticated;
grant execute on function public.cancel_friend_request(uuid) to authenticated;
grant execute on function public.remove_friend(uuid) to authenticated;
grant execute on function public.get_friends_overview() to authenticated;
grant execute on function public.ping_presence() to authenticated;
grant execute on function public.clear_presence() to authenticated;

notify pgrst, 'reload schema';
