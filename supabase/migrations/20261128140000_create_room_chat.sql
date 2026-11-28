-- StudyCircle: canlı lobi sohbeti
--
-- Ön koşullar:
-- * 20261128130000_create_study_rooms.sql ve 20261128130100_study_rooms_realtime.sql uygulanmış olmalı.
-- * pg_cron eklentisi etkin olmalı (20261128130200_schedule_stale_cleanup.sql ile aynı ön koşul).
--
-- Yaklaşım (ücretsiz plan limitlerine uygun, hafif)
-- * Mesajlar public.room_messages tablosunda kalıcı tutulur. İstemci tabloya doğrudan
--   erişemez; okuma ve yazma iki RPC ile yapılır: get_room_messages, send_room_message.
-- * Üyelik kontrolü tek bir indeks aramasıdır (room_members_one_active_room: user_id, left_at is null).
-- * Yeni mesajda veritabanı mevcut "room:<lobi-id>" özel kanalına "chat_message" sinyali gönderir.
--   Sinyalde mesaj İÇERİĞİ YOKTUR; yalnızca lobi kimliği ve mesaj numarası (id) bulunur.
--   İstemci yalnızca bildiği son mesajdan sonrakileri get_room_messages ile çeker.
-- * Mesaj göndermek bağlantı sinyali (heartbeat) veya çalışma oturumu yazmaz; ek yazma işlemi yoktur.
-- * Kaçırılan sinyaller: mevcut 30 sn'lik heartbeat yanıtı lobinin son mesaj numarasını da döndürür
--   (tek indeks okuması). İstemci yalnızca elindeki son numaradan büyükse yeni mesajları çeker.
--   Ek zamanlayıcı veya polling yoktur.
--
-- Eşzamanlılık ve kilit sırası
-- * send_room_message, lobi RPC'leriyle aynı kalıbı kullanır: önce kullanıcı kilidi (private.lock_user,
--   7301) ve private.expire_user_if_stale, sonra üyelik kontrolü. Böylece aynı kullanıcının
--   leave_room çağrısıyla sırayla çalışır: lobiden ayrıldıktan sonra o lobiye mesaj yazılamaz.
--   Kullanıcı kilidi aynı zamanda spam kontrolünün paralel isteklerle aşılmasını engeller.
-- * Mesaj numarası (identity) INSERT sırasında atanır; iki eşzamanlı işlemde numara sırası ile
--   commit sırası farklı olabilir. Bu durumda okuyan istemci büyük numarayı görüp küçüğü kalıcı
--   olarak atlayabilirdi. Bunu önlemek için INSERT'ten hemen önce LOBİ BAŞINA bir transaction kilidi
--   (advisory lock 7303) alınır ve commit'e kadar tutulur. Aynı lobide numaralar commit sırasıyla
--   atanır: bir okuma N numaralı mesajı görüyorsa, o lobide N'den küçük bütün mesajlar zaten
--   görünürdür. Kilit yalnızca INSERT ve commit süresince tutulur.
-- * Kilit sırası: kullanıcı kilidi (7301) → lobi sohbet kilidi (7303) → (yabancı anahtar kontrolü
--   için rooms satırında KEY SHARE). Lobi satırını FOR UPDATE ile tutan işlemler (katılma, ayrılma)
--   7303'ü hiç almaz ve başka kullanıcıların 7301 kilidini beklemez; kilitlenme zinciri oluşmaz.
-- * Basit spam engeli: aynı kullanıcı 10 sn içinde en fazla 5 mesaj gönderebilir; aynı metni
--   60 sn içinde art arda tekrar gönderemez.
-- * Temizlik (pg_cron, günde bir): 30 günden eski mesajlar ve 24 saatten uzun süredir kapalı
--   lobilerin mesajları silinir. Temizlik YALNIZCA room_messages tablosunu siler.
-- * Mesajlar düz metindir; istemci HTML olarak yorumlamaz.

-- 1) Tablo ve indeksler --------------------------------------------------------

create table if not exists public.room_messages (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  constraint room_messages_body_length check (char_length(body) between 1 and 500)
);

-- Son 50 mesaj ve "şu numaradan sonraki mesajlar" sorguları; kapalı lobi temizliği.
create index if not exists room_messages_room_id_idx
  on public.room_messages (room_id, id desc);

-- Spam kontrolü: kullanıcının son mesajları.
create index if not exists room_messages_user_id_idx
  on public.room_messages (user_id, id desc);

-- 30 günlük temizlik.
create index if not exists room_messages_created_at_idx
  on public.room_messages (created_at);

-- Kapalı lobilerin bulunması (yalnızca kapanmış lobiler indekslenir; rooms verisi değişmez).
create index if not exists rooms_closed_at_idx
  on public.rooms (closed_at)
  where closed_at is not null;

comment on table public.room_messages is
  'Lobi sohbet mesajları (düz metin, en fazla 500 karakter). 30 gün veya lobi kapandıktan 24 saat sonra silinir.';

-- 2) Row Level Security ve izinler ------------------------------------------------
-- RLS açık ve hiçbir politika yok: istemci tabloyu doğrudan okuyamaz ve yazamaz.
-- Tüm erişim aşağıdaki security definer RPC'lerle, auth.uid() ve aktif üyelik kontrolüyle yapılır.

alter table public.room_messages enable row level security;
revoke all on table public.room_messages from public, anon, authenticated;

-- 3) RPC fonksiyonları -------------------------------------------------------------

-- Mesaj gönder. Dönen mesaj, gönderen istemcinin listeye hemen eklemesi içindir.
create or replace function public.send_room_message(p_room_id uuid, p_body text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_body text;
  v_now timestamptz;
  v_last_body text;
  v_last_at timestamptz;
  v_fifth_at timestamptz;
  v_message public.room_messages%rowtype;
begin
  -- Düz metin: satır sonları birleştirilir, kontrol karakterleri atılır,
  -- 3+ boş satır ikiye indirilir, baştaki/sondaki boşluklar kırpılır.
  v_body := regexp_replace(coalesce(p_body, ''), E'\r\n?', E'\n', 'g');
  v_body := regexp_replace(v_body, '[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]', '', 'g');
  v_body := regexp_replace(v_body, E'\n{3,}', E'\n\n', 'g');
  v_body := btrim(v_body, E' \t\n');

  if v_body = '' then
    raise exception using errcode = 'P0001', message = 'empty_message';
  end if;
  if char_length(v_body) > 500 then
    raise exception using errcode = 'P0001', message = 'message_too_long';
  end if;

  -- Lobi RPC'leriyle aynı kalıp: kullanıcı kilidi → kendi zaman aşımı kontrolü → işlem.
  -- leave_room ile aynı anda çağrılırsa ikisi sırayla çalışır; aynı kullanıcının mesajları da
  -- sırayla işlenir (spam kontrolü paralel isteklerle aşılamaz).
  perform private.lock_user(v_uid);
  perform private.expire_user_if_stale(v_uid, true);

  -- Üyelik kilit altında kontrol edilir (tek indeks araması: room_members_one_active_room).
  if not exists (
    select 1 from public.room_members
    where user_id = v_uid and left_at is null and room_id = p_room_id
  ) then
    raise exception using errcode = 'P0001', message = 'not_member';
  end if;

  -- Kilit beklenmiş olabileceği için gerçek saat kullanılır (now() işlem başlangıcıdır).
  v_now := clock_timestamp();

  select body, created_at into v_last_body, v_last_at
  from public.room_messages
  where user_id = v_uid
  order by id desc
  limit 1;

  if v_last_body = v_body and v_last_at > v_now - interval '60 seconds' then
    raise exception using errcode = 'P0001', message = 'duplicate_message';
  end if;

  select created_at into v_fifth_at
  from public.room_messages
  where user_id = v_uid
  order by id desc
  limit 1 offset 4;

  if v_fifth_at > v_now - interval '10 seconds' then
    raise exception using errcode = 'P0001', message = 'rate_limited';
  end if;

  -- Lobi başına sohbet kilidi (7303): aynı lobide mesaj numaraları commit sırasıyla atanır.
  -- Numara INSERT'te atandığı için kilit INSERT'ten ÖNCE alınır; commit'e kadar tutulur.
  perform pg_advisory_xact_lock(7303, hashtext(p_room_id::text));

  insert into public.room_messages (room_id, user_id, body, created_at)
  values (p_room_id, v_uid, v_body, clock_timestamp())
  returning * into v_message;

  return (
    select jsonb_build_object(
      'id', v_message.id,
      'user_id', v_message.user_id,
      'display_name', p.display_name,
      'username', p.username,
      'body', v_message.body,
      'created_at', v_message.created_at
    )
    from public.profiles as p
    where p.id = v_message.user_id
  );
end;
$$;

-- Mesajları getir.
-- * p_after_id null: lobinin son 50 mesajı.
-- * p_after_id dolu: yalnızca bu numaradan sonraki mesajlar (en fazla 50).
--   50'den fazla yeni mesaj varsa en yeni 50 döner ve reset = true olur
--   (istemci listesini bunlarla değiştirir; arada boşluk kalmaz).
-- Mesajlar eskiden yeniye sıralı döner. Kilit almaz; tek bir anlık görüntü (snapshot) okur.
-- Aynı lobide numaralar commit sırasıyla atandığı için (bkz. 7303) dönen en büyük numaradan
-- küçük, henüz görünmeyen bir mesaj kalmaz; istemci bu numarayı güvenle "son alınan" kabul eder.
create or replace function public.get_room_messages(p_room_id uuid, p_after_id bigint default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_count integer;
  v_messages jsonb;
begin
  if not exists (
    select 1 from public.room_members
    where user_id = v_uid and left_at is null and room_id = p_room_id
  ) then
    raise exception using errcode = 'P0001', message = 'not_member';
  end if;

  select
    count(*)::integer,
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'id', r.id,
          'user_id', r.user_id,
          'display_name', p.display_name,
          'username', p.username,
          'body', r.body,
          'created_at', r.created_at
        )
        order by r.id
      ) filter (where r.rn <= 50),
      '[]'::jsonb
    )
  into v_count, v_messages
  from (
    select recent.*, row_number() over (order by recent.id desc) as rn
    from (
      select m.id, m.user_id, m.body, m.created_at
      from public.room_messages as m
      where m.room_id = p_room_id
        and (p_after_id is null or m.id > p_after_id)
      order by m.id desc
      limit 51
    ) as recent
  ) as r
  join public.profiles as p on p.id = r.user_id;

  return jsonb_build_object(
    'messages', v_messages,
    'reset', p_after_id is null or v_count > 50
  );
end;
$$;

-- Mevcut bağlantı sinyaline lobinin son mesaj numarası eklenir (kaçırılan sinyaller için).
-- Lobi mantığı 20261128130000_create_study_rooms.sql'deki heartbeat ile AYNIDIR; yalnızca
-- yanıta last_message_id alanı eklenir (room_messages_room_id_idx üzerinde tek indeks okuması).
-- Kilit sırası değişmez. Numara commit sırasıyla atandığı için (bkz. 7303) bu değerden küçük
-- bütün mesajlar zaten görünürdür.
create or replace function public.heartbeat()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_room_id uuid;
  v_last_message_id bigint;
begin
  perform private.lock_user(v_uid);
  perform private.expire_user_if_stale(v_uid, true);

  select room_id into v_room_id
  from public.room_members
  where user_id = v_uid and left_at is null;

  if v_room_id is not null then
    perform private.touch_heartbeat(v_uid);

    select m.id into v_last_message_id
    from public.room_messages as m
    where m.room_id = v_room_id
    order by m.id desc
    limit 1;
  end if;

  return jsonb_build_object(
    'is_member', v_room_id is not null,
    'my_state', private.my_state(v_uid),
    'last_message_id', v_last_message_id
  );
end;
$$;

revoke all on function public.heartbeat() from public, anon;
grant execute on function public.heartbeat() to authenticated;

revoke all on function public.send_room_message(uuid, text) from public, anon;
revoke all on function public.get_room_messages(uuid, bigint) from public, anon;
grant execute on function public.send_room_message(uuid, text) to authenticated;
grant execute on function public.get_room_messages(uuid, bigint) to authenticated;

-- 4) Realtime sinyali --------------------------------------------------------------
-- Mevcut "room:<id>" özel kanalı ve "Lobi üyeleri lobi kanalını dinleyebilir" politikası
-- yeniden kullanılır; yeni kanal veya politika eklenmez. Sinyal mesaj içeriği taşımaz.

create or replace function private.notify_room_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform realtime.send(
      jsonb_build_object('room_id', new.room_id, 'message_id', new.id),
      'chat_message',
      'room:' || new.room_id::text,
      true
    );
  exception
    when others then
      -- Sinyal gönderilemese bile mesaj kaydedilir; istemci bir sonraki yenilemede alır.
      null;
  end;
  return null;
end;
$$;

revoke all on function private.notify_room_message() from public, anon, authenticated;

drop trigger if exists room_messages_notify on public.room_messages;
create trigger room_messages_notify
  after insert on public.room_messages
  for each row execute function private.notify_room_message();

-- 5) Zamanlanmış temizlik (günde bir) ------------------------------------------------
-- YALNIZCA public.room_messages silinir. Lobiler, üyelikler, çalışma oturumları/aralıkları,
-- hedefler ve profiller değişmez. Silinen satır sayısını döndürür.

create or replace function private.cleanup_room_messages()
returns integer
language plpgsql
set search_path = ''
as $$
declare
  v_old integer;
  v_closed integer;
begin
  delete from public.room_messages
  where created_at < now() - interval '30 days';
  get diagnostics v_old = row_count;

  delete from public.room_messages as m
  using public.rooms as r
  where r.id = m.room_id
    and r.closed_at is not null
    and r.closed_at < now() - interval '24 hours';
  get diagnostics v_closed = row_count;

  return v_old + v_closed;
end;
$$;

revoke all on function private.cleanup_room_messages() from public, anon, authenticated;

do $$
begin
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise exception
      'pg_cron eklentisi etkin değil. Supabase panelinde Database → Extensions bölümünden pg_cron''u etkinleştirip bu dosyayı tekrar çalıştırın.';
  end if;

  -- Her gün 03:17 UTC (Türkiye saatiyle 06:17). Dosya tekrar çalıştırılabilir.
  perform cron.unschedule(jobid) from cron.job where jobname = 'studycircle-cleanup-chat';
  perform cron.schedule('studycircle-cleanup-chat', '17 3 * * *', 'select private.cleanup_room_messages()');
end;
$$;

notify pgrst, 'reload schema';
