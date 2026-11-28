-- StudyCircle: özel mesajlaşma (DM), kullanıcı engelleme ve şikâyet
--
-- Ön koşullar (hepsi uygulanmış olmalı):
--   20261128130000_create_study_rooms.sql, 20261128130100_study_rooms_realtime.sql,
--   20261128150000_extend_profiles.sql, 20261128150100_create_friendships.sql
--
-- Ürün kuralları
-- * Yalnızca karşılıklı kabul edilmiş arkadaşlar mesajlaşabilir; aralarında engel olmamalı.
-- * Bire bir konuşma; bir kullanıcı çifti için en fazla bir konuşma (benzersiz indeks).
-- * Mesajlar düz metin, 1–500 karakter. Ayrıca "lobi daveti" mesajı: içeriği sunucu üretir
--   (gönderenin o an aktif üyesi olduğu HERKESE AÇIK lobi); istemcinin yazdığı metin hiçbir zaman
--   davet kartı olarak yorumlanmaz.
-- * Okunmamış sayısı: konuşma başına, kullanıcı başına "son okunan mesaj numarası" (geri gitmez).
--   Konum yalnızca mark_dm_read ile ilerler (mesaj göndermek ilerletmez). Kendi mesajların okunmamış
--   sayılmaz. Karşı tarafa okundu/görüldü bilgisi gösterilmez.
-- * Mesaj geçmişi şimdilik otomatik silinmez (saklama süresi ileride kararlaştırılacak).
--
-- Güvenlik modeli
-- * Tablolar istemciye kapalıdır (RLS açık, politika ve izin yok). Tüm işlemler security definer
--   RPC'lerle; kimlik her zaman auth.uid(). Konuşma, (ben, karşı taraf) çiftinden bulunur; üçüncü
--   kişiler başkalarının konuşmasına hiçbir parametreyle ulaşamaz.
-- * Gönderirken arkadaşlık ve engel durumu sunucuda, kilit altında yeniden kontrol edilir.
--
-- Eşzamanlılık ve kilit sırası (mevcut arkadaşlık kilitleriyle tutarlı)
-- * Çift kilidi 7304 (arkadaşlık migration'ındaki private.lock_friend_pair) yeniden kullanılır:
--   mesaj gönderme, lobi daveti, engelleme, engeli kaldırma ve (mevcut) arkadaşlıktan çıkarma aynı
--   kilidi alır. Böylece "arkadaşlıktan çıkar / engelle" ile "mesaj gönder" yarışında biri önce
--   tamamlanır; engellendikten veya arkadaşlık bittikten sonra mesaj kaydedilemez.
-- * Aynı kilit konuşma içinde mesaj numarası (identity) ile commit sırasının aynı olmasını sağlar
--   (lobi sohbetindeki 7303 ile aynı mantık): bir okuma N numaralı mesajı görüyorsa o konuşmada
--   N'den küçük bütün mesajlar görünürdür; istemci "N'den sonrakiler" sorgusunda mesaj kaçırmaz.
-- * Gönderen kilidi 7307 (DM spam sayımı için), şikâyet kilidi 7308 (şikâyet sınırı için).
-- * Sıra: [kullanıcı 7301, yalnızca lobi davetinde] → gönderen (7306 arkadaşlık isteği / 7307 DM) →
--   çift (7304). Çift kilidini tutan hiçbir işlem başka bir advisory lock beklemez; 7307'yi tutan işlem
--   7301 beklemez; lobi işlemleri 7307/7304 almaz. Döngü (deadlock) oluşamaz. Lobi sohbet kilidi
--   (7303) ve avatar kilidi (7305) bu işlemlerde alınmaz.
--
-- Realtime
-- * Kullanıcı başına TEK özel kanal: "user:<kullanıcı-id>". Yalnızca sahibi dinleyebilir;
--   istemciler hiçbir kanala yazamaz (INSERT politikası yok). Mevcut "room:<id>" kanalı ve
--   politikası değişmez; Realtime "Allow public access" ayarı değişmez.
-- * Yeni mesajda iki katılımcının kanalına "dm_message" sinyali gider: yalnızca konuşma kimliği ve
--   mesaj numarası (içerik, ad veya profil bilgisi yok). İstemci mesajları yetkili RPC ile çeker.
-- * Okuma işaretlendiğinde yalnızca kullanıcının kendi kanalına "dm_read" sinyali gider
--   (diğer sekmelerdeki okunmamış sayısı için).
-- * Politika denetimi (realtime.messages üzerindeki tüm politikalar bu projeden):
--   - SELECT "Lobi üyeleri lobi kanalını dinleyebilir": yalnızca "room:<uuid>" biçimi + aktif üyelik;
--     "user:..." konularıyla hiçbir zaman eşleşmez.
--   - SELECT "Kullanıcı kendi bildirim kanalını dinleyebilir" (bu dosya): yalnızca konu tam olarak
--     "user:<auth.uid()>" ise. Başka kullanıcının kanalına abone olunamaz.
--   - İki politika da yalnızca extension = 'broadcast'; presence yetkisi yoktur.
--   - INSERT/UPDATE/DELETE politikası YOKTUR (eski "Lobi üyeleri lobi kanalına yazabilir" politikası
--     20261128130100'de kaldırıldı). İstemciler hiçbir özel kanala yayın yapamaz; sinyalleri yalnızca
--     veritabanı (realtime.send, security definer) gönderir.
--   - Herkese açık (private olmayan) kanallar Realtime "Allow public access" kapalı olduğu için
--     reddedilir; bu ayar değiştirilmemelidir. Kontrol sorgusu PROGRESS.md'dedir.
--
-- Engelleme
-- * Engelleme mevcut arkadaşlığı ve bekleyen istekleri siler; engel varken iki taraf birbirine
--   arkadaşlık isteği veya mesaj gönderemez (sunucuda). Engel kaldırılınca arkadaşlık geri gelmez.
-- * Eski konuşma iki katılımcıya salt okunur kalır.
-- * DESTEKLENMEYEN (bu görevde): lobi sohbetinde engelli kullanıcının mesajlarını gizleme ve aynı
--   herkese açık lobiye katılmayı engelleme. Lobi altyapısı değiştirilmedi.
--
-- Şikâyet
-- * Kullanıcı bir profili veya KENDİSİNE gelen bir DM mesajını şikâyet edebilir. Kanıt (profil ve
--   mesaj kopyası) şikâyet anında private.reports içinde saklanır; mesaj sonradan silinse de kalır.
-- * Şikâyetler hiçbir kullanıcıya açık değildir (Data API'ye açık olmayan private şema).
-- * Şikâyet kaydının alınması moderasyonun yapıldığı anlamına GELMEZ. Gerçek kullanıcılara
--   açılmadan önce şikâyet inceleme ve moderasyon süreci kurulmalıdır.

-- 1) Tablolar ----------------------------------------------------------------------

create table if not exists public.dm_conversations (
  id uuid primary key default gen_random_uuid(),
  user_low uuid not null references public.profiles (id) on delete cascade,
  user_high uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  last_message_id bigint,
  last_message_at timestamptz,
  -- Kullanıcı başına son okunan mesaj numarası (yalnızca artar).
  low_last_read_id bigint not null default 0,
  high_last_read_id bigint not null default 0,
  constraint dm_conversations_ordered check (user_low < user_high)
);

-- Bir çift için tek konuşma.
create unique index if not exists dm_conversations_pair_key
  on public.dm_conversations (user_low, user_high);

create index if not exists dm_conversations_user_high_idx
  on public.dm_conversations (user_high);

create table if not exists public.dm_messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.dm_conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null default 'text',
  body text,
  room_id uuid references public.rooms (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint dm_messages_kind_values check (kind in ('text', 'room_invite')),
  constraint dm_messages_text_body check (
    (kind = 'text' and body is not null and char_length(body) between 1 and 500)
    or (kind = 'room_invite' and body is null)
  )
);

-- Son 50 mesaj, "şu numaradan sonraki/önceki" sayfalama, okunmamış sayımı.
create index if not exists dm_messages_conversation_idx
  on public.dm_messages (conversation_id, id desc);

-- Spam kontrolü: gönderenin son mesajları.
create index if not exists dm_messages_sender_idx
  on public.dm_messages (sender_id, id desc);

create table if not exists public.user_blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint user_blocks_not_self check (blocker_id <> blocked_id)
);

create index if not exists user_blocks_blocked_idx
  on public.user_blocks (blocked_id);

-- Şikâyetler: yalnızca veritabanında; hiçbir API rolü erişemez. Hesap silinse de kanıt kalır.
create table if not exists private.reports (
  id bigint generated always as identity primary key,
  reporter_id uuid references public.profiles (id) on delete set null,
  target_user_id uuid references public.profiles (id) on delete set null,
  message_id bigint references public.dm_messages (id) on delete set null,
  reason text not null,
  details text,
  evidence jsonb not null,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  constraint reports_reason_values check (reason in ('spam', 'harassment', 'inappropriate', 'impersonation', 'other')),
  constraint reports_details_length check (details is null or char_length(details) between 1 and 300),
  constraint reports_status_values check (status in ('open', 'reviewed', 'dismissed'))
);

create index if not exists reports_reporter_idx
  on private.reports (reporter_id, created_at desc);

comment on table public.dm_conversations is 'Bire bir özel konuşmalar. Çift başına tek satır. Erişim yalnızca RPC ile.';
comment on table public.dm_messages is 'Özel mesajlar (düz metin veya sunucunun ürettiği lobi daveti). Erişim yalnızca RPC ile.';
comment on table public.user_blocks is 'Kullanıcı engellemeleri. Erişim yalnızca RPC ile.';
comment on table private.reports is 'Şikâyet kayıtları ve kanıtları. Kayıt alınması moderasyon yapıldığı anlamına gelmez.';

alter table public.dm_conversations enable row level security;
alter table public.dm_messages enable row level security;
alter table public.user_blocks enable row level security;
alter table private.reports enable row level security;

revoke all on table public.dm_conversations, public.dm_messages, public.user_blocks from public, anon, authenticated;
revoke all on table private.reports from public, anon, authenticated;

-- 2) Yardımcı fonksiyonlar (private) ------------------------------------------------------

create or replace function private.lock_dm_sender(p_uid uuid)
returns void
language sql
set search_path = ''
as $$
  select pg_advisory_xact_lock(7307, hashtext(p_uid::text));
$$;

create or replace function private.is_blocked_between(p_a uuid, p_b uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.user_blocks
    where (blocker_id = p_a and blocked_id = p_b)
       or (blocker_id = p_b and blocked_id = p_a)
  );
$$;

create or replace function private.are_friends(p_a uuid, p_b uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.friendships
    where user_low = least(p_a, p_b) and user_high = greatest(p_a, p_b)
      and status = 'accepted'
  );
$$;

-- Lobi sohbetindeki metin temizliğiyle aynı kurallar (20261128140000_create_room_chat.sql).
create or replace function private.clean_message_text(p_text text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_body text;
begin
  v_body := regexp_replace(coalesce(p_text, ''), E'\r\n?', E'\n', 'g');
  v_body := regexp_replace(v_body, '[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]', '', 'g');
  v_body := regexp_replace(v_body, E'\n{3,}', E'\n\n', 'g');
  return btrim(v_body, E' \t\n');
end;
$$;

-- Bir mesajın istemciye dönen hâli. Lobi davetinde lobinin GÜNCEL durumu (açık mı, doluluk) eklenir.
create or replace function private.dm_message_json(p_message_id bigint)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', m.id,
    'sender_id', m.sender_id,
    'kind', m.kind,
    'body', m.body,
    'created_at', m.created_at,
    'room', case when m.kind = 'room_invite' then (
      select jsonb_build_object(
        'id', r.id,
        'name', r.name,
        'topic', r.topic,
        'capacity', r.capacity,
        'is_open', r.closed_at is null and r.visibility = 'public',
        'member_count', (
          select count(*)::integer from public.room_members as rm
          where rm.room_id = r.id and rm.left_at is null
        )
      )
      from public.rooms as r
      where r.id = m.room_id
    ) end
  )
  from public.dm_messages as m
  where m.id = p_message_id;
$$;

create or replace function private.dm_conversation_id(p_a uuid, p_b uuid)
returns uuid
language sql
stable
set search_path = ''
as $$
  select id from public.dm_conversations
  where user_low = least(p_a, p_b) and user_high = greatest(p_a, p_b);
$$;

-- Gönderim ön kontrolleri ve kilitler. Çağıran (mesajı gönderecek olan) kullanıcı v_uid.
-- Kilit sırası: gönderen (7307) → çift (7304). Konuşma yoksa oluşturulur; kimliği döner.
create or replace function private.prepare_dm_send(p_uid uuid, p_other uuid)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_conversation_id uuid;
  v_fifth_at timestamptz;
begin
  if p_other is null or p_other = p_uid then
    raise exception using errcode = 'P0001', message = 'cannot_message';
  end if;

  perform private.lock_dm_sender(p_uid);
  perform private.lock_friend_pair(p_uid, p_other);

  -- Kilit altında yeniden kontrol: arkadaşlıktan çıkarma veya engelleme bu noktadan sonra
  -- tamamlanamaz; önce tamamlandıysa burada görülür.
  if not private.are_friends(p_uid, p_other) or private.is_blocked_between(p_uid, p_other) then
    raise exception using errcode = 'P0001', message = 'cannot_message';
  end if;

  -- Lobi sohbetiyle aynı hız sınırı: 10 sn'de en fazla 5 mesaj (tüm konuşmalar toplamı).
  select created_at into v_fifth_at
  from public.dm_messages
  where sender_id = p_uid
  order by id desc
  limit 1 offset 4;

  if v_fifth_at > clock_timestamp() - interval '10 seconds' then
    raise exception using errcode = 'P0001', message = 'rate_limited';
  end if;

  insert into public.dm_conversations (user_low, user_high)
  values (least(p_uid, p_other), greatest(p_uid, p_other))
  on conflict (user_low, user_high) do nothing;

  v_conversation_id := private.dm_conversation_id(p_uid, p_other);
  return v_conversation_id;
end;
$$;

-- Mesajı kaydeder ve konuşmanın son mesajını günceller.
-- Okuma konumu burada İLERLETİLMEZ: aksi hâlde henüz görüntülenmemiş gelen mesajlar okunmuş
-- sayılabilirdi. Konum yalnızca mark_dm_read ile, gerçekten görüntülenen mesaja göre ilerler.
-- Kullanıcının kendi mesajları okunmamış sayımına zaten dahil edilmez (dm_unread_count).
create or replace function private.insert_dm(
  p_conversation_id uuid,
  p_sender uuid,
  p_kind text,
  p_body text,
  p_room_id uuid
)
returns bigint
language plpgsql
set search_path = ''
as $$
declare
  v_id bigint;
  v_now timestamptz := clock_timestamp();
begin
  insert into public.dm_messages (conversation_id, sender_id, kind, body, room_id, created_at)
  values (p_conversation_id, p_sender, p_kind, p_body, p_room_id, v_now)
  returning id into v_id;

  update public.dm_conversations
  set last_message_id = v_id,
      last_message_at = v_now
  where id = p_conversation_id;

  return v_id;
end;
$$;

-- Kullanıcının bu konuşmadaki okuma konumu.
create or replace function private.dm_my_read_id(p_conversation_id uuid, p_uid uuid)
returns bigint
language sql
stable
set search_path = ''
as $$
  select case when c.user_low = p_uid then c.low_last_read_id else c.high_last_read_id end
  from public.dm_conversations as c
  where c.id = p_conversation_id;
$$;

-- Okunmamış mesaj sayısı (karşı tarafın mesajları; en fazla 99 sayılır).
create or replace function private.dm_unread_count(p_conversation_id uuid, p_uid uuid, p_read_id bigint)
returns integer
language sql
stable
set search_path = ''
as $$
  select count(*)::integer
  from (
    select 1 from public.dm_messages as m
    where m.conversation_id = p_conversation_id
      and m.id > p_read_id
      and m.sender_id <> p_uid
    limit 99
  ) as unread;
$$;

-- Realtime kanalı: "user:<kendi id'n>". RLS politikası kullanıcı adına çalıştığı için security definer.
create or replace function private.can_access_user_topic(p_topic text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_topic is not null
    and (select auth.uid()) is not null
    and p_topic = 'user:' || (select auth.uid())::text;
$$;

revoke all on function private.lock_dm_sender(uuid) from public, anon, authenticated;
revoke all on function private.is_blocked_between(uuid, uuid) from public, anon, authenticated;
revoke all on function private.are_friends(uuid, uuid) from public, anon, authenticated;
revoke all on function private.clean_message_text(text) from public, anon, authenticated;
revoke all on function private.dm_message_json(bigint) from public, anon, authenticated;
revoke all on function private.dm_conversation_id(uuid, uuid) from public, anon, authenticated;
revoke all on function private.prepare_dm_send(uuid, uuid) from public, anon, authenticated;
revoke all on function private.insert_dm(uuid, uuid, text, text, uuid) from public, anon, authenticated;
revoke all on function private.dm_my_read_id(uuid, uuid) from public, anon, authenticated;
revoke all on function private.dm_unread_count(uuid, uuid, bigint) from public, anon, authenticated;
revoke all on function private.can_access_user_topic(text) from public, anon, authenticated;
grant execute on function private.can_access_user_topic(text) to authenticated;

-- 3) Mesaj gönderme --------------------------------------------------------------------

create or replace function public.send_dm(p_user_id uuid, p_body text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_body text := private.clean_message_text(p_body);
  v_conversation_id uuid;
  v_last_body text;
  v_last_at timestamptz;
  v_id bigint;
begin
  if v_body = '' then
    raise exception using errcode = 'P0001', message = 'empty_message';
  end if;
  if char_length(v_body) > 500 then
    raise exception using errcode = 'P0001', message = 'message_too_long';
  end if;

  v_conversation_id := private.prepare_dm_send(v_uid, p_user_id);

  -- Lobi sohbetiyle aynı kural: aynı metin 60 sn içinde art arda gönderilemez (bu konuşmada).
  select body, created_at into v_last_body, v_last_at
  from public.dm_messages
  where conversation_id = v_conversation_id and sender_id = v_uid
  order by id desc
  limit 1;

  if v_last_body = v_body and v_last_at > clock_timestamp() - interval '60 seconds' then
    raise exception using errcode = 'P0001', message = 'duplicate_message';
  end if;

  v_id := private.insert_dm(v_conversation_id, v_uid, 'text', v_body, null);
  return jsonb_build_object('conversation_id', v_conversation_id, 'message', private.dm_message_json(v_id));
end;
$$;

-- Lobi daveti: lobi istemciden ALINMAZ; gönderenin şu an aktif üyesi olduğu herkese açık ve açık
-- lobi sunucuda bulunur. Davetli (özel) lobiler ve davet kodları hiçbir zaman paylaşılmaz.
-- Üyelik GÜNCEL olmalı: lobi RPC'lerindeki kalıpla önce kullanıcı kilidi (7301) alınır ve
-- bağlantısı kopmuş üyelik kapatılır (expire_user_if_stale); üyelik kilit altında okunur. Böylece
-- leave_room ile yarışamaz ve 10 dk'dan uzun süredir bağlantısı olmayan üyelikle davet gönderilemez.
-- Kilit sırası: kullanıcı (7301) → DM gönderen (7307) → çift (7304). 7307/7304'ü tutan hiçbir işlem
-- 7301 beklemez; lobi işlemleri 7307/7304 almaz. Döngü oluşmaz.
create or replace function public.send_dm_room_invite(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_room_id uuid;
  v_conversation_id uuid;
  v_id bigint;
begin
  perform private.lock_user(v_uid);
  perform private.expire_user_if_stale(v_uid, true);

  select r.id into v_room_id
  from public.room_members as m
  join public.rooms as r on r.id = m.room_id
  where m.user_id = v_uid
    and m.left_at is null
    and r.visibility = 'public'
    and r.closed_at is null;

  if v_room_id is null then
    raise exception using errcode = 'P0001', message = 'no_public_room';
  end if;

  v_conversation_id := private.prepare_dm_send(v_uid, p_user_id);

  -- Aynı lobiye 60 sn içinde tekrar davet gönderilmez.
  if exists (
    select 1 from public.dm_messages
    where conversation_id = v_conversation_id
      and sender_id = v_uid
      and kind = 'room_invite'
      and room_id = v_room_id
      and created_at > clock_timestamp() - interval '60 seconds'
  ) then
    raise exception using errcode = 'P0001', message = 'duplicate_message';
  end if;

  v_id := private.insert_dm(v_conversation_id, v_uid, 'room_invite', null, v_room_id);
  return jsonb_build_object('conversation_id', v_conversation_id, 'message', private.dm_message_json(v_id));
end;
$$;

-- 4) Mesaj okuma ----------------------------------------------------------------------

-- Konuşma mesajları. Konuşma (ben, p_user_id) çiftinden bulunur; başkasının konuşmasına erişilemez.
-- * İkisi de null: son 50 mesaj (reset = true).
-- * p_after_id: yalnızca bu numaradan sonrakiler (en fazla 50; daha fazlaysa en yeni 50 + reset).
-- * p_before_id: bu numaradan önceki en fazla 50 mesaj (eski mesajları yükleme).
-- Mesajlar eskiden yeniye sıralıdır. Arkadaşlık bitse veya engel olsa da geçmiş salt okunur görünür.
create or replace function public.get_dm_messages(
  p_user_id uuid,
  p_after_id bigint default null,
  p_before_id bigint default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_conversation_id uuid;
  v_count integer := 0;
  v_messages jsonb := '[]'::jsonb;
begin
  if p_user_id is null or p_user_id = v_uid then
    raise exception using errcode = 'P0001', message = 'user_not_found';
  end if;

  v_conversation_id := private.dm_conversation_id(v_uid, p_user_id);

  if v_conversation_id is not null then
    select
      count(*)::integer,
      coalesce(jsonb_agg(private.dm_message_json(x.id) order by x.id) filter (where x.rn <= 50), '[]'::jsonb)
    into v_count, v_messages
    from (
      select recent.id, row_number() over (order by recent.id desc) as rn
      from (
        select m.id
        from public.dm_messages as m
        where m.conversation_id = v_conversation_id
          and (p_after_id is null or m.id > p_after_id)
          and (p_before_id is null or m.id < p_before_id)
        order by m.id desc
        limit 51
      ) as recent
    ) as x;
  end if;

  return jsonb_build_object(
    'conversation_id', v_conversation_id,
    'messages', v_messages,
    'reset', p_before_id is null and (p_after_id is null or v_count > 50),
    -- Son 50 / önceki 50 / (reset olan) sonraki istekte: daha eski mesaj var mı.
    -- reset olmayan "sonraki" isteklerde bu alan bilgi taşımaz; istemci yok sayar.
    'has_more_before', v_count > 50,
    'last_read_id', coalesce(private.dm_my_read_id(v_conversation_id, v_uid), 0),
    'can_send', private.are_friends(v_uid, p_user_id) and not private.is_blocked_between(v_uid, p_user_id),
    'blocked_by_me', exists (
      select 1 from public.user_blocks where blocker_id = v_uid and blocked_id = p_user_id
    )
  );
end;
$$;

-- Okundu işareti: istemcinin ekranda gösterdiği en yeni mesajın numarası gönderilir.
-- * Numara BU konuşmaya ait bir mesaj olmalıdır (başka konuşmanın veya var olmayan bir numara
--   gönderilirse hiçbir şey yazılmaz ve hata döner).
-- * Konum yalnızca ileri gider (greatest); değişiklik yoksa yazma yapılmaz.
-- * Diğer sekmeler için kendi kanalına "dm_read" sinyali gönderilir.
create or replace function public.mark_dm_read(p_user_id uuid, p_message_id bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_conversation_id uuid;
begin
  v_conversation_id := private.dm_conversation_id(v_uid, p_user_id);
  if v_conversation_id is null or p_message_id is null then
    return jsonb_build_object('updated', false);
  end if;

  if not exists (
    select 1 from public.dm_messages
    where id = p_message_id and conversation_id = v_conversation_id
  ) then
    raise exception using errcode = 'P0001', message = 'message_not_found';
  end if;

  update public.dm_conversations as c
  set low_last_read_id = case
        when c.user_low = v_uid then greatest(c.low_last_read_id, p_message_id)
        else c.low_last_read_id
      end,
      high_last_read_id = case
        when c.user_high = v_uid then greatest(c.high_last_read_id, p_message_id)
        else c.high_last_read_id
      end
  where c.id = v_conversation_id
    and (
      (c.user_low = v_uid and c.low_last_read_id < p_message_id)
      or (c.user_high = v_uid and c.high_last_read_id < p_message_id)
    );

  if not found then
    return jsonb_build_object('updated', false);
  end if;

  begin
    perform realtime.send(
      jsonb_build_object('conversation_id', v_conversation_id),
      'dm_read',
      'user:' || v_uid::text,
      true
    );
  exception
    when others then
      null;
  end;

  return jsonb_build_object('updated', true);
end;
$$;

-- Mesajlar sayfası: konuşmalar (en yeni 100), son mesaj özeti, okunmamış sayıları. Tek toplu sorgu.
create or replace function public.get_dm_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_conversations jsonb;
begin
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'conversation_id', c.id,
      'user', private.user_card_json(v_uid, c.other_id),
      'last_message', (
        select jsonb_build_object(
          'kind', m.kind,
          'preview', left(m.body, 80),
          'from_me', m.sender_id = v_uid,
          'created_at', m.created_at
        )
        from public.dm_messages as m
        where m.id = c.last_message_id
      ),
      'last_message_id', c.last_message_id,
      'unread_count', private.dm_unread_count(c.id, v_uid, c.my_read_id),
      'can_send', private.are_friends(v_uid, c.other_id) and not private.is_blocked_between(v_uid, c.other_id)
    )
    order by c.last_message_at desc
  ), '[]'::jsonb)
  into v_conversations
  from (
    select
      dc.id,
      dc.last_message_id,
      dc.last_message_at,
      case when dc.user_low = v_uid then dc.user_high else dc.user_low end as other_id,
      case when dc.user_low = v_uid then dc.low_last_read_id else dc.high_last_read_id end as my_read_id
    from public.dm_conversations as dc
    where (dc.user_low = v_uid or dc.user_high = v_uid)
      and dc.last_message_id is not null
    order by dc.last_message_at desc
    limit 100
  ) as c;

  return jsonb_build_object('conversations', v_conversations);
end;
$$;

-- Menü rozeti ve kurtarma için hafif özet (tek sorgu).
-- * total_unread: yalnızca okunmamış mesajı olan konuşmalar sayılır.
-- * activity_key: konuşmaların son mesaj numaralarının toplamı ve konuşma sayısı. Konuşma başına
--   son mesaj numarası yalnızca artar; bu nedenle HERHANGİ bir konuşmaya yeni mesaj gelince anahtar
--   mutlaka değişir. Global "en yeni numara" bunu garanti etmez: farklı konuşmalarda commit sırası
--   farklı olabilir (küçük numaralı bir mesaj, büyük numaralı bir mesajdan sonra commit edilebilir).
--   İstemci kurtarma kararını bu anahtara göre verir.
create or replace function public.get_dm_unread_summary()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_total integer;
  v_latest bigint;
  v_activity_sum numeric;
  v_conversation_count integer;
begin
  select
    coalesce(sum(case
      when c.last_message_id > c.my_read_id then private.dm_unread_count(c.id, v_uid, c.my_read_id)
      else 0
    end), 0)::integer,
    max(c.last_message_id),
    coalesce(sum(c.last_message_id::numeric), 0),
    count(*)::integer
  into v_total, v_latest, v_activity_sum, v_conversation_count
  from (
    select
      dc.id,
      dc.last_message_id,
      case when dc.user_low = v_uid then dc.low_last_read_id else dc.high_last_read_id end as my_read_id
    from public.dm_conversations as dc
    where (dc.user_low = v_uid or dc.user_high = v_uid)
      and dc.last_message_id is not null
  ) as c;

  return jsonb_build_object(
    'total_unread', v_total,
    'latest_message_id', v_latest,
    'activity_key', v_conversation_count::text || ':' || v_activity_sum::text
  );
end;
$$;

-- 5) Engelleme --------------------------------------------------------------------------

-- Engelle: arkadaşlık ve bekleyen istekler silinir. Çift kilidi altında (mesaj gönderme ve
-- arkadaşlık işlemleriyle sırayla).
create or replace function public.block_user(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
begin
  if p_user_id is null or p_user_id = v_uid then
    raise exception using errcode = 'P0001', message = 'cannot_block_self';
  end if;
  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception using errcode = 'P0001', message = 'user_not_found';
  end if;

  perform private.lock_friend_pair(v_uid, p_user_id);

  insert into public.user_blocks (blocker_id, blocked_id)
  values (v_uid, p_user_id)
  on conflict (blocker_id, blocked_id) do nothing;

  delete from public.friendships
  where user_low = least(v_uid, p_user_id) and user_high = greatest(v_uid, p_user_id);

  return jsonb_build_object('blocked', true);
end;
$$;

-- Engeli kaldır: arkadaşlık geri gelmez.
create or replace function public.unblock_user(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
begin
  if p_user_id is null or p_user_id = v_uid then
    return jsonb_build_object('blocked', false);
  end if;

  perform private.lock_friend_pair(v_uid, p_user_id);

  delete from public.user_blocks
  where blocker_id = v_uid and blocked_id = p_user_id;

  return jsonb_build_object('blocked', false);
end;
$$;

-- Engellediğin kişiler (seni kimin engellediği gösterilmez).
create or replace function public.get_blocked_users()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_users jsonb;
begin
  select coalesce(jsonb_agg(private.user_card_json(v_uid, b.blocked_id) order by b.created_at desc), '[]'::jsonb)
  into v_users
  from public.user_blocks as b
  where b.blocker_id = v_uid;

  return v_users;
end;
$$;

-- 6) Şikâyet -------------------------------------------------------------------------------

-- Profil veya KENDİNE gelen DM mesajı şikâyeti. Kanıt şikâyet anında kopyalanır.
-- Sınırlar: 24 saatte en fazla 10 şikâyet; aynı kişi/mesaj için 24 saat içinde tekrar şikâyet yok.
create or replace function public.report_user(
  p_user_id uuid,
  p_reason text,
  p_details text default null,
  p_message_id bigint default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_details text := nullif(private.clean_single_line(p_details), '');
  v_profile jsonb;
  v_message jsonb;
  v_count integer;
begin
  if p_user_id is null or p_user_id = v_uid then
    raise exception using errcode = 'P0001', message = 'cannot_report_self';
  end if;
  if p_reason is null or p_reason not in ('spam', 'harassment', 'inappropriate', 'impersonation', 'other') then
    raise exception using errcode = 'P0001', message = 'report_reason_invalid';
  end if;
  if v_details is not null and char_length(v_details) > 300 then
    raise exception using errcode = 'P0001', message = 'report_details_too_long';
  end if;

  v_profile := private.profile_json(p_user_id);
  if v_profile is null then
    raise exception using errcode = 'P0001', message = 'user_not_found';
  end if;

  -- Mesaj şikâyeti: mesaj, şikâyet edenin katıldığı konuşmada olmalı ve şikâyet edilen kişi
  -- tarafından gönderilmiş olmalı (başkalarının konuşmaları ve kendi mesajın şikâyet edilemez).
  if p_message_id is not null then
    select jsonb_build_object(
      'message_id', m.id,
      'conversation_id', m.conversation_id,
      'kind', m.kind,
      'body', m.body,
      'room_id', m.room_id,
      'created_at', m.created_at
    )
    into v_message
    from public.dm_messages as m
    where m.id = p_message_id
      and m.sender_id = p_user_id
      and m.conversation_id = private.dm_conversation_id(v_uid, p_user_id);

    if v_message is null then
      raise exception using errcode = 'P0001', message = 'report_message_invalid';
    end if;
  end if;

  perform pg_advisory_xact_lock(7308, hashtext(v_uid::text));

  select count(*) into v_count
  from private.reports
  where reporter_id = v_uid and created_at > now() - interval '24 hours';
  if v_count >= 10 then
    raise exception using errcode = 'P0001', message = 'report_rate_limited';
  end if;

  if exists (
    select 1 from private.reports
    where reporter_id = v_uid
      and target_user_id = p_user_id
      and message_id is not distinct from p_message_id
      and created_at > now() - interval '24 hours'
  ) then
    raise exception using errcode = 'P0001', message = 'already_reported';
  end if;

  insert into private.reports (reporter_id, target_user_id, message_id, reason, details, evidence)
  values (
    v_uid,
    p_user_id,
    p_message_id,
    p_reason,
    v_details,
    jsonb_build_object('profile', v_profile, 'message', v_message, 'reported_at', now())
  );

  return jsonb_build_object('reported', true);
end;
$$;

-- 7) Mevcut fonksiyonlara engel kontrolü (create or replace; önceki dosyalar değişmez) ----------

-- 20261128150100_create_friendships.sql'deki send_friend_request ile AYNIDIR; yalnızca kilitlerden
-- sonra engel kontrolü eklendi. Kimin kimi engellediği açığa çıkarılmaz (genel hata kodu).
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

  if private.is_blocked_between(v_uid, p_user_id) then
    raise exception using errcode = 'P0001', message = 'cannot_send_request';
  end if;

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

-- 20261128150100_create_friendships.sql'deki get_user_profile ile AYNIDIR; yanıta blocked_by_me ve
-- can_message eklendi. Karşı tarafın seni engelleyip engellemediği gösterilmez.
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
    'room', case when v_relation = 'friends' then private.public_room_of(p_user_id) end,
    'blocked_by_me', exists (
      select 1 from public.user_blocks where blocker_id = v_uid and blocked_id = p_user_id
    ),
    'can_message', v_relation = 'friends' and not private.is_blocked_between(v_uid, p_user_id)
  );
end;
$$;

-- 8) İzinler -------------------------------------------------------------------------------------

revoke all on function public.send_dm(uuid, text) from public, anon;
revoke all on function public.send_dm_room_invite(uuid) from public, anon;
revoke all on function public.get_dm_messages(uuid, bigint, bigint) from public, anon;
revoke all on function public.mark_dm_read(uuid, bigint) from public, anon;
revoke all on function public.get_dm_overview() from public, anon;
revoke all on function public.get_dm_unread_summary() from public, anon;
revoke all on function public.block_user(uuid) from public, anon;
revoke all on function public.unblock_user(uuid) from public, anon;
revoke all on function public.get_blocked_users() from public, anon;
revoke all on function public.report_user(uuid, text, text, bigint) from public, anon;
revoke all on function public.send_friend_request(uuid) from public, anon;
revoke all on function public.get_user_profile(uuid) from public, anon;

grant execute on function public.send_dm(uuid, text) to authenticated;
grant execute on function public.send_dm_room_invite(uuid) to authenticated;
grant execute on function public.get_dm_messages(uuid, bigint, bigint) to authenticated;
grant execute on function public.mark_dm_read(uuid, bigint) to authenticated;
grant execute on function public.get_dm_overview() to authenticated;
grant execute on function public.get_dm_unread_summary() to authenticated;
grant execute on function public.block_user(uuid) to authenticated;
grant execute on function public.unblock_user(uuid) to authenticated;
grant execute on function public.get_blocked_users() to authenticated;
grant execute on function public.report_user(uuid, text, text, bigint) to authenticated;
grant execute on function public.send_friend_request(uuid) to authenticated;
grant execute on function public.get_user_profile(uuid) to authenticated;

-- 9) Realtime: kullanıcı başına bildirim kanalı ------------------------------------------------

-- Yeni mesajda iki katılımcının kanalına sinyal (içerik yok). Sinyal gönderilemese bile mesaj
-- kaydedilir; istemci kurtarma sorgusuyla alır.
create or replace function private.notify_dm_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_low uuid;
  v_high uuid;
begin
  select user_low, user_high into v_low, v_high
  from public.dm_conversations
  where id = new.conversation_id;

  begin
    perform realtime.send(
      jsonb_build_object('conversation_id', new.conversation_id, 'message_id', new.id),
      'dm_message',
      'user:' || v_low::text,
      true
    );
    perform realtime.send(
      jsonb_build_object('conversation_id', new.conversation_id, 'message_id', new.id),
      'dm_message',
      'user:' || v_high::text,
      true
    );
  exception
    when others then
      null;
  end;
  return null;
end;
$$;

revoke all on function private.notify_dm_message() from public, anon, authenticated;

drop trigger if exists dm_messages_notify on public.dm_messages;
create trigger dm_messages_notify
  after insert on public.dm_messages
  for each row execute function private.notify_dm_message();

-- Kullanıcı yalnızca kendi "user:<id>" kanalını dinleyebilir. Mevcut lobi kanalı politikası ayrıdır.
-- INSERT politikası yoktur: istemciler kanala sahte mesaj yayınlayamaz.
drop policy if exists "Kullanıcı kendi bildirim kanalını dinleyebilir" on realtime.messages;
create policy "Kullanıcı kendi bildirim kanalını dinleyebilir"
  on realtime.messages
  for select
  to authenticated
  using (
    realtime.messages.extension = 'broadcast'
    and private.can_access_user_topic((select realtime.topic()))
  );

notify pgrst, 'reload schema';
