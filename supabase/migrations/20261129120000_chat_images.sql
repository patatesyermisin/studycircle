-- StudyCircle: lobi sohbetinde ve özel mesajlarda (DM) fotoğraf paylaşımı
--
-- Ön koşullar (hepsi uygulanmış olmalı):
--   20261128130000_create_study_rooms.sql, 20261128140000_create_room_chat.sql,
--   20261128150100_create_friendships.sql, 20261129100000_create_direct_messages.sql
--   (pg_cron etkin olmalı)
--
-- Amaç: öğrencilerin çözemedikleri soruların fotoğraflarını göndererek yardım alabilmesi.
--
-- Ürün kuralları
-- * Mesaj başına en fazla bir fotoğraf; yalnızca fotoğraf veya fotoğraf + metin (metin ≤ 500).
-- * İstemci fotoğrafı yeniden kodlar (EXIF/konum bilgisi atılır): uzun kenar ≤ 1600 px, WebP
--   (yoksa JPEG), ≤ 500 KB. Orijinal dosya ≤ 5 MB (istemcide). Storage'a yalnızca WebP/JPEG gider.
--
-- Akış (istemcinin gönderdiği yol, kimlik veya sohbet bilgisine güvenilmez)
--   1) create_chat_image_upload: sunucu yetkiyi kontrol eder (lobi üyeliği / arkadaşlık ve engel),
--      hız sınırını uygular ve dosya yolunu KENDİSİ üretir. Bir "bekleyen yükleme" kaydı açılır.
--   2) İstemci dosyayı bu yola yükler. Storage INSERT politikası yalnızca, çağıranın kendi bekleyen,
--      iptal edilmemiş ve süresi dolmamış kaydındaki yola izin verir.
--   3) send_room_image_message / send_dm_image: kayıt SATIR KİLİDİYLE kilitlenir; sahip, kapsam ve
--      sohbet eşleşmesi, tek kullanım (bağlanmamış, iptal edilmemiş), Storage'da dosyanın gerçekten
--      bulunması ve metadata'daki boyut (1–512000) ile MIME kontrol edilir; mesaj kaydedilir ve dosya
--      mesaja bağlanır. Aynı dosya ikinci bir mesaja bağlanamaz (attached_at + benzersiz mesaj kolonları).
--   İptal (fotoğrafı kaldırma / başarısız yükleme / temizlik):
--   a) cancel_chat_images: kayıt AYNI satır kilidi altında iptal edildi olarak işaretlenir (bağlanmışsa
--      iptal edilmez). İptal edilen kayıt artık gönderilemez ve ona dosya yüklenemez.
--   b) Ancak bundan sonra istemci dosyayı Storage API ile silebilir (silme politikası iptal edilmiş ve
--      bağlanmamış kayıt ister). Gönderim ile iptal yarışırsa ikisinden biri önce tamamlanır: gönderim
--      kazanırsa dosya korunur; iptal kazanırsa gönderim reddedilir. Bozuk fotoğraf mesajı oluşmaz.
--   Kayıtlar istemci tarafından SİLİNMEZ: iptal edilenler hız sınırında sayılmaya devam eder ve iptalle
--   yarışan, sonradan tamamlanan bir yüklemenin (sahipsiz) dosyası ileride bu kayıtla bulunabilir.
--
-- Güvenlik
-- * Fotoğraf verisi veritabanında tutulmaz (binary/Base64 yok); yalnızca dosya yolu ve metadata.
-- * Özel "chat-images" bucket'ı; public URL yok. Görüntüleme kısa süreli imzalı URL ile (istemcide
--   10 dk). İmzalı URL süresi boyunca bağlantıya sahip olan herkes görseli açabilir; lobiden ayrılan
--   biri, önceden aldığı URL'yi süresi dolana kadar kullanabilir. Yeni URL alamaz.
-- * Görme: lobi fotoğrafı yalnızca lobinin AKTİF üyelerine; DM fotoğrafı yalnızca konuşmanın iki
--   katılımcısına (arkadaşlık bitse/engel olsa da eski geçmiş salt okunur görünür).
-- * Silme: kullanıcı yalnızca kendi, sunucuda iptal edilmiş ve hiçbir mesaja bağlanmamış dosyasını
--   silebilir. Bağlanmış dosya Storage üzerinden silinemez; yanıtı kaybolan başarılı bir gönderimin
--   dosyası istemci tarafından yanlışlıkla silinemez (bağlanmış kayıt iptal edilemez). UPDATE yok.
--   Storage API silme için SELECT de gerektirdiğinden sahibi kendi bağlanmamış dosyalarını görebilir;
--   başka kullanıcıların erişimi genişletilmez.
-- * MIME ve boyut kontrolleri (bucket ve bu dosyadaki kontroller) istemcinin bildirdiği türe ve
--   Storage'ın kaydettiği metadata'ya dayanır; dosyanın GERÇEK İÇERİĞİ DOĞRULANMAZ (sunucuda resim
--   çözümleme yoktur). Genişlik/yükseklik istemcinin bildirdiğidir. İstemci dosyayı tarayıcıda resim
--   olarak çözüp yeniden kodlar; kötü niyetli bir istemci bunu atlayabilir. Görseller her zaman <img>
--   ile gösterilir (çalıştırılabilir içerik olarak yorumlanmaz).
-- * Spam: fotoğraf mesajları mevcut sınırlara tabidir (lobi: 10 sn'de 5 mesaj; DM: 10 sn'de 5 mesaj).
--   Yükleme hakkı: 10 dk'da en fazla 10 (iptal edilenler dahil), aynı anda en fazla 5 bekleyen
--   (bağlanmamış, iptal edilmemiş) yükleme; başarısız gönderimler veya iptaller üzerinden sınırsız
--   dosya yüklenemez. İstemci başarısız gönderimi aynı yüklemeyle tekrar dener (yeniden yüklemez).
-- * İçerik moderasyonu YOKTUR: fotoğraflar otomatik veya insan denetiminden geçmez. Sistem bu hâliyle
--   çocuklar için güvenli kabul edilemez; gerçek kullanıcılardan önce moderasyon gereklidir.
-- * Şikâyet: DM fotoğraf mesajı mevcut şikâyet sistemiyle şikâyet edilebilir; kanıta dosya yolu ve
--   metadata eklenir ve dosya "şikâyette saklanacak" olarak işaretlenir. Lobi sohbeti mesajları için
--   şikâyet desteği YOKTUR (yalnızca profil şikâyet edilebilir) — bilinen eksiklik.
--
-- Eşzamanlılık ve kilit sırası (mevcut sıralar korunur)
-- * Yükleme hakkı: yalnızca kullanıcı başına yükleme kilidi 7309 (sayım için); başka kilit almaz.
-- * Lobi fotoğrafı: kullanıcı (7301) → lobi sohbeti (7303) → chat_images satırı (FOR UPDATE).
--   (Metin mesajındaki send_room_message ile aynı sıra.)
-- * DM fotoğrafı: DM gönderen (7307) → çift (7304) → chat_images satırı (FOR UPDATE).
--   (Metin DM'deki send_dm ile aynı sıra.)
-- * chat_images satır kilidini tutan hiçbir işlem advisory lock beklemez; döngü oluşmaz.
--
-- Temizlik (Storage nesneleri SQL ile SİLİNMEZ)
-- * Veritabanı tarafı (bu dosya, pg_cron günde bir): süresi dolan kayıtlar expired_at ile işaretlenir
--   ve görme politikası onlara erişimi hemen kapatır:
--   - 24 saatten eski, hiç bağlanmamış yüklemeler,
--   - mesajı silinmiş lobi fotoğrafları (mevcut sohbet temizliği: 30 gün / lobi kapandıktan 24 saat),
--   - mesajı silinmiş DM fotoğrafları (ör. hesap silinmesi).
--   DM fotoğrafları normalde mesaj geçmişiyle birlikte saklanır (DM geçmişi otomatik silinmez).
-- * İstemci tarafı: iptal edilen/başarısız yüklemenin kaydı önce iptal edilir, sonra dosyası Storage
--   API ile silinir; bir sonraki yüklemeden önce kullanıcının eski (15 dk+) veya iptal edilmiş ama
--   dosyası hâlâ duran yüklemeleri de aynı yolla temizlenir.
-- * FİZİKSEL SİLME (süresi dolmuş/iptal edilmiş dosyaların Storage'dan otomatik kaldırılması) BU
--   DOSYADA YOKTUR: Storage API'yi yetkili çağıran bir sunucu işi (ör. zamanlanmış Supabase Edge
--   Function) gerektirir. O zamana kadar bu dosyalar Storage'da yer kaplar; bağlanmamış olanları
--   yalnızca sahibi, süresi dolmuş bağlanmış olanları hiç kimse göremez.
-- * Gelecekteki fiziksel temizlik şunları dikkate almalıdır: retained_for_report = true olan dosyalar
--   VE private.reports kanıtlarında (evidence → message → image → path) geçen yollar korunmalıdır.
-- * Cascade sınırlaması: hesap (profiles) veya lobi (rooms) silinirse ilgili chat_images kayıtları
--   cascade ile silinir; Storage'daki dosyalar SAHİPSİZ kalır ve bu kayıtlar olmadan bulunamaz
--   (yalnızca Storage listesi ile kayıtların karşılaştırılmasıyla). Hesap silme akışı henüz yoktur;
--   lobiler silinmez (kapanır).

-- 1) Mesaj tablolarına fotoğraf bayrağı ---------------------------------------------------

-- Lobi sohbeti: metin artık isteğe bağlı (yalnızca fotoğraf mesajı için).
alter table public.room_messages add column if not exists has_image boolean not null default false;
alter table public.room_messages alter column body drop not null;
alter table public.room_messages drop constraint if exists room_messages_body_length;
alter table public.room_messages drop constraint if exists room_messages_body_or_image;
alter table public.room_messages add constraint room_messages_body_or_image check (
  (body is not null and char_length(body) between 1 and 500)
  or (body is null and has_image)
);

-- DM: metin mesajı (kind = 'text') fotoğraf içerebilir; lobi daveti içeremez.
alter table public.dm_messages add column if not exists has_image boolean not null default false;
alter table public.dm_messages drop constraint if exists dm_messages_text_body;
alter table public.dm_messages add constraint dm_messages_text_body check (
  (kind = 'text' and (
    (body is not null and char_length(body) between 1 and 500)
    or (body is null and has_image)
  ))
  or (kind = 'room_invite' and body is null and not has_image)
);

-- 2) Fotoğraf kayıtları ---------------------------------------------------------------------

create table if not exists public.chat_images (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  scope text not null,
  room_id uuid references public.rooms (id) on delete cascade,
  dm_user_low uuid references public.profiles (id) on delete cascade,
  dm_user_high uuid references public.profiles (id) on delete cascade,
  storage_path text not null,
  mime_type text not null,
  width integer not null,
  height integer not null,
  size_bytes integer not null,
  created_at timestamptz not null default now(),
  attached_at timestamptz,
  room_message_id bigint references public.room_messages (id) on delete set null,
  dm_message_id bigint references public.dm_messages (id) on delete set null,
  -- İptal: kayıt SİLİNMEZ (hız sınırında sayılmaya devam eder; yarım kalan dosya sonradan bulunabilir).
  cancelled_at timestamptz,
  expired_at timestamptz,
  retained_for_report boolean not null default false,
  constraint chat_images_cancel_or_attach check (cancelled_at is null or attached_at is null),
  constraint chat_images_scope_values check (scope in ('room', 'dm')),
  constraint chat_images_scope_target check (
    (scope = 'room' and room_id is not null and dm_user_low is null and dm_user_high is null and dm_message_id is null)
    or (scope = 'dm' and room_id is null and dm_user_low is not null and dm_user_high is not null
        and dm_user_low < dm_user_high and room_message_id is null)
  ),
  constraint chat_images_mime_values check (mime_type in ('image/webp', 'image/jpeg')),
  constraint chat_images_dimensions check (width between 1 and 1600 and height between 1 and 1600),
  constraint chat_images_size check (size_bytes between 1 and 512000)
);

-- Bir dosya yolu tek kayıtta; bir mesaj en fazla bir fotoğraf.
create unique index if not exists chat_images_path_key on public.chat_images (storage_path);
create unique index if not exists chat_images_room_message_key
  on public.chat_images (room_message_id) where room_message_id is not null;
create unique index if not exists chat_images_dm_message_key
  on public.chat_images (dm_message_id) where dm_message_id is not null;

-- Hız sınırı ve bekleyen yükleme sayımı.
create index if not exists chat_images_owner_idx on public.chat_images (owner_id, created_at desc);

-- Günlük işaretleme işi için.
create index if not exists chat_images_active_idx on public.chat_images (created_at) where expired_at is null;

comment on table public.chat_images is
  'Sohbet fotoğrafı kayıtları (yalnızca Storage yolu ve metadata). Erişim yalnızca RPC ve Storage politikaları ile.';

alter table public.chat_images enable row level security;
revoke all on table public.chat_images from public, anon, authenticated;

-- 3) Yardımcı fonksiyonlar (private) ------------------------------------------------------

create or replace function private.lock_image_uploader(p_uid uuid)
returns void
language sql
set search_path = ''
as $$
  select pg_advisory_xact_lock(7309, hashtext(p_uid::text));
$$;

-- İstemciye dönen fotoğraf bilgisi (süresi dolmuşsa null).
create or replace function private.chat_image_json(p_image_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', ci.id,
    'path', ci.storage_path,
    'width', ci.width,
    'height', ci.height
  )
  from public.chat_images as ci
  where ci.id = p_image_id and ci.expired_at is null;
$$;

-- Gönderimde: bekleyen yükleme kaydını SATIR KİLİDİYLE kilitler ve doğrular. Kapsam ve sohbet
-- SUNUCUNUN bildiği değerlerle karşılaştırılır (istemcinin yoluna güvenilmez). İptal edilmiş, süresi
-- dolmuş veya bağlanmış kayıt gönderilemez. Storage'da dosyanın gerçekten bulunduğu; metadata'da
-- boyut ve MIME bilgisinin MEVCUT olduğu, boyutun 1–512000 bayt arasında ve MIME'ın kayıttakiyle aynı
-- olduğu kontrol edilir. (Bu, dosyanın gerçek içeriğini doğrulamaz; Storage'ın kaydettiği bilgidir.)
-- cancel_chat_images aynı satırı kilitlediği için gönderim ile iptal sırayla işlenir.
-- Dönen değer: kayıt kimliği.
create or replace function private.lock_pending_chat_image(
  p_image_id uuid,
  p_uid uuid,
  p_scope text,
  p_room_id uuid,
  p_dm_low uuid,
  p_dm_high uuid
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_image public.chat_images%rowtype;
  v_size bigint;
  v_mime text;
begin
  select * into v_image
  from public.chat_images
  where id = p_image_id
  for update;

  if not found
    or v_image.owner_id <> p_uid
    or v_image.scope <> p_scope
    or v_image.attached_at is not null
    or v_image.cancelled_at is not null
    or v_image.expired_at is not null
    or v_image.created_at < now() - interval '1 hour'
    or (p_scope = 'room' and v_image.room_id is distinct from p_room_id)
    or (p_scope = 'dm' and (v_image.dm_user_low is distinct from p_dm_low or v_image.dm_user_high is distinct from p_dm_high))
  then
    raise exception using errcode = 'P0001', message = 'image_not_available';
  end if;

  select
    case when (o.metadata ->> 'size') ~ '^[0-9]{1,12}$' then (o.metadata ->> 'size')::bigint end,
    o.metadata ->> 'mimetype'
  into v_size, v_mime
  from storage.objects as o
  where o.bucket_id = 'chat-images' and o.name = v_image.storage_path;

  if not found then
    raise exception using errcode = 'P0001', message = 'image_not_uploaded';
  end if;
  -- Metadata eksikse (ör. yükleme henüz tamamlanmadıysa) veya değerler sınır dışıysa reddedilir.
  if v_size is null
    or v_mime is null
    or v_size not between 1 and 512000
    or v_mime is distinct from v_image.mime_type then
    raise exception using errcode = 'P0001', message = 'image_invalid';
  end if;

  return v_image.id;
end;
$$;

-- Storage politikaları (kullanıcı adına çalışır; security definer).
-- Yükleme: yol, çağıranın kendi bekleyen (bağlanmamış, İPTAL EDİLMEMİŞ, süresi dolmamış) ve
-- 1 saatten yeni kaydına ait olmalı. İptal edilmiş bir yüklemeye dosya yüklenemez.
create or replace function private.can_upload_chat_image(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.chat_images as ci
    where ci.storage_path = p_name
      and ci.owner_id = (select auth.uid())
      and ci.attached_at is null
      and ci.cancelled_at is null
      and ci.expired_at is null
      and ci.created_at > now() - interval '1 hour'
  );
$$;

-- Görme:
-- * Bağlanmış fotoğraf: lobi → lobinin aktif üyesi; DM → konuşmanın iki katılımcısı; süresi
--   dolmuş (expired) kayıtlar kimseye açılmaz.
-- * Bağlanmamış (bekleyen, iptal edilmiş veya süresi dolmuş) dosya: YALNIZCA sahibi. Storage API
--   silme (remove) için de SELECT yetkisi gerektirdiğinden sahibinin kendi iptal edilmiş dosyasını
--   temizleyebilmesi buna bağlıdır. Başka hiçbir kullanıcının erişimi genişlemez.
create or replace function private.can_read_chat_image(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.chat_images as ci
    where ci.storage_path = p_name
      and (
        (ci.attached_at is null and ci.owner_id = (select auth.uid()))
        or (
          ci.attached_at is not null
          and ci.expired_at is null
          and (
            (ci.scope = 'room' and ci.room_message_id is not null and private.is_active_member(ci.room_id))
            or (ci.scope = 'dm' and ci.dm_message_id is not null
                and (select auth.uid()) in (ci.dm_user_low, ci.dm_user_high))
          )
        )
      )
  );
$$;

-- Silme: yalnızca sahibine ait, sunucuda ÖNCE iptal edilmiş (cancel_chat_images) ve hiçbir mesaja
-- bağlanmamış dosya. Gönderim başarılıysa (bağlanmışsa) kayıt iptal edilemez ve dosya silinemez;
-- yanıtı kaybolan başarılı bir gönderimin dosyası da böylece korunur.
create or replace function private.can_delete_chat_image(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.chat_images as ci
    where ci.storage_path = p_name
      and ci.owner_id = (select auth.uid())
      and ci.attached_at is null
      and ci.cancelled_at is not null
  );
$$;

revoke all on function private.lock_image_uploader(uuid) from public, anon, authenticated;
revoke all on function private.chat_image_json(uuid) from public, anon, authenticated;
revoke all on function private.lock_pending_chat_image(uuid, uuid, text, uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function private.can_upload_chat_image(text) from public, anon, authenticated;
revoke all on function private.can_read_chat_image(text) from public, anon, authenticated;
revoke all on function private.can_delete_chat_image(text) from public, anon, authenticated;
grant execute on function private.can_upload_chat_image(text) to authenticated;
grant execute on function private.can_read_chat_image(text) to authenticated;
grant execute on function private.can_delete_chat_image(text) to authenticated;

-- 4) Yükleme hakkı ve istemci temizliği ----------------------------------------------------

-- p_scope = 'room': p_target = lobi kimliği (çağıran aktif üye olmalı).
-- p_scope = 'dm':   p_target = karşı tarafın kullanıcı kimliği (arkadaş olmalı, engel olmamalı).
-- Dosya yolu sunucuda üretilir: room/<lobi>/<kullanıcı>/<uuid>.<uzantı> veya
-- dm/<küçük-id>_<büyük-id>/<kullanıcı>/<uuid>.<uzantı>. Son yetki kontrolü gönderimde, kilit altında.
create or replace function public.create_chat_image_upload(
  p_scope text,
  p_target uuid,
  p_mime_type text,
  p_width integer,
  p_height integer,
  p_size_bytes integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_ext text;
  v_low uuid;
  v_high uuid;
  v_path text;
  v_id uuid := gen_random_uuid();
  v_count integer;
begin
  if p_scope is null or p_scope not in ('room', 'dm') or p_target is null then
    raise exception using errcode = 'P0001', message = 'image_invalid';
  end if;
  if p_mime_type is null or p_mime_type not in ('image/webp', 'image/jpeg') then
    raise exception using errcode = 'P0001', message = 'image_type';
  end if;
  if p_width is null or p_height is null or p_width not between 1 and 1600 or p_height not between 1 and 1600 then
    raise exception using errcode = 'P0001', message = 'image_invalid';
  end if;
  if p_size_bytes is null or p_size_bytes not between 1 and 512000 then
    raise exception using errcode = 'P0001', message = 'image_too_large';
  end if;

  v_ext := case when p_mime_type = 'image/webp' then 'webp' else 'jpg' end;

  if p_scope = 'room' then
    if not exists (
      select 1 from public.room_members
      where user_id = v_uid and left_at is null and room_id = p_target
    ) then
      raise exception using errcode = 'P0001', message = 'not_member';
    end if;
    v_path := 'room/' || p_target::text || '/' || v_uid::text || '/' || v_id::text || '.' || v_ext;
  else
    if p_target = v_uid
      or not private.are_friends(v_uid, p_target)
      or private.is_blocked_between(v_uid, p_target) then
      raise exception using errcode = 'P0001', message = 'cannot_message';
    end if;
    v_low := least(v_uid, p_target);
    v_high := greatest(v_uid, p_target);
    v_path := 'dm/' || v_low::text || '_' || v_high::text || '/' || v_uid::text || '/' || v_id::text || '.' || v_ext;
  end if;

  -- Sayım kullanıcı kilidi altında (paralel isteklerle aşılamaz).
  perform private.lock_image_uploader(v_uid);

  -- 10 dk'da en fazla 10 yükleme hakkı. Kayıtlar istemci tarafından silinemediği için (iptal yalnızca
  -- işaretler) iptal edilen yüklemeler de sayılmaya devam eder; iptal ederek sınır aşılamaz.
  select count(*) into v_count
  from public.chat_images
  where owner_id = v_uid and created_at > now() - interval '10 minutes';
  if v_count >= 10 then
    raise exception using errcode = 'P0001', message = 'image_rate_limited';
  end if;

  -- Aynı anda en fazla 5 bekleyen (bağlanmamış, iptal edilmemiş) yükleme.
  select count(*) into v_count
  from public.chat_images
  where owner_id = v_uid
    and attached_at is null
    and cancelled_at is null
    and expired_at is null
    and created_at > now() - interval '1 hour';
  if v_count >= 5 then
    raise exception using errcode = 'P0001', message = 'too_many_pending_images';
  end if;

  insert into public.chat_images (
    id, owner_id, scope, room_id, dm_user_low, dm_user_high,
    storage_path, mime_type, width, height, size_bytes
  )
  values (
    v_id, v_uid, p_scope,
    case when p_scope = 'room' then p_target end,
    v_low, v_high,
    v_path, p_mime_type, p_width, p_height, p_size_bytes
  );

  return jsonb_build_object('id', v_id, 'path', v_path);
end;
$$;

-- İstemci temizliği için: kullanıcının Storage'da hâlâ dosyası bulunan, bağlanmamış eski yüklemeleri
-- (iptal edilmiş veya 15 dk'dan eski; en fazla 20). Dosyası zaten silinmiş kayıtlar dönmez.
create or replace function public.get_my_stale_chat_uploads()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_rows jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'path', s.storage_path)), '[]'::jsonb)
  into v_rows
  from (
    select ci.id, ci.storage_path
    from public.chat_images as ci
    where ci.owner_id = v_uid
      and ci.attached_at is null
      and (ci.cancelled_at is not null or ci.created_at < now() - interval '15 minutes')
      and exists (
        select 1 from storage.objects as o
        where o.bucket_id = 'chat-images' and o.name = ci.storage_path
      )
    order by ci.created_at
    limit 20
  ) as s;

  return v_rows;
end;
$$;

-- Yükleme iptali (fotoğrafı kaldırma, başarısız yükleme, sekme kapanması sonrası temizlik).
-- * Her kayıt SATIR KİLİDİ altında işlenir (gönderim de aynı satırı kilitler): mesaja bağlanmış
--   kayıt iptal edilmez; bağlanmamış kayıt cancelled_at ile işaretlenir.
-- * İptal edilen kayıt artık gönderilemez ve ona dosya yüklenemez.
-- * Kayıt SİLİNMEZ: hız sınırında sayılmaya devam eder; devam eden bir yüklemeyle yarışıp sonradan
--   oluşan (sahipsiz) dosya da bu kayıt sayesinde ileride bulunup temizlenebilir.
-- * Yalnızca bu çağrıdan SONRA istemci dosyayı Storage API ile silebilir (silme politikası iptal
--   edilmiş kayıt ister). Dönen değer: iptal edilen kayıtların kimlikleri (zaten iptal edilmiş olanlar
--   dahil; bağlanmış olanlar hariç).
create or replace function public.cancel_chat_images(p_ids uuid[])
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_cancelled jsonb;
begin
  if p_ids is null or cardinality(p_ids) = 0 then
    return '[]'::jsonb;
  end if;

  with locked as (
    select ci.id
    from public.chat_images as ci
    where ci.id = any (p_ids[1:20])
      and ci.owner_id = v_uid
      and ci.attached_at is null
    order by ci.id
    for update
  ),
  updated as (
    update public.chat_images as ci
    set cancelled_at = coalesce(ci.cancelled_at, now())
    from locked
    where ci.id = locked.id
      and ci.attached_at is null
    returning ci.id
  )
  select coalesce(jsonb_agg(updated.id), '[]'::jsonb) into v_cancelled from updated;

  return v_cancelled;
end;
$$;

-- 5) Fotoğraflı mesaj gönderme ------------------------------------------------------------

-- Lobi mesajının istemciye dönen hâli (fotoğraf dahil).
create or replace function private.room_message_json(p_message_id bigint)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', m.id,
    'user_id', m.user_id,
    'display_name', p.display_name,
    'username', p.username,
    'body', m.body,
    'created_at', m.created_at,
    'image', (
      select private.chat_image_json(ci.id)
      from public.chat_images as ci
      where ci.room_message_id = m.id
    )
  )
  from public.room_messages as m
  join public.profiles as p on p.id = m.user_id
  where m.id = p_message_id;
$$;

revoke all on function private.room_message_json(bigint) from public, anon, authenticated;

-- Lobi: fotoğraf (+ isteğe bağlı metin). send_room_message ile aynı kalıp ve kilit sırası:
-- kullanıcı (7301) → zaman aşımı kontrolü → üyelik → spam (10 sn'de 5) → lobi sohbeti (7303) → kayıt.
create or replace function public.send_room_image_message(p_room_id uuid, p_body text, p_image_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_body text := nullif(private.clean_message_text(p_body), '');
  v_fifth_at timestamptz;
  v_image_id uuid;
  v_message_id bigint;
begin
  if v_body is not null and char_length(v_body) > 500 then
    raise exception using errcode = 'P0001', message = 'message_too_long';
  end if;

  perform private.lock_user(v_uid);
  perform private.expire_user_if_stale(v_uid, true);

  if not exists (
    select 1 from public.room_members
    where user_id = v_uid and left_at is null and room_id = p_room_id
  ) then
    raise exception using errcode = 'P0001', message = 'not_member';
  end if;

  -- Lobi sohbetiyle aynı hız sınırı (metin ve fotoğraf mesajları birlikte sayılır).
  select created_at into v_fifth_at
  from public.room_messages
  where user_id = v_uid
  order by id desc
  limit 1 offset 4;

  if v_fifth_at > clock_timestamp() - interval '10 seconds' then
    raise exception using errcode = 'P0001', message = 'rate_limited';
  end if;

  -- Lobi başına sohbet kilidi: numaralar commit sırasıyla atanır (send_room_message ile aynı).
  perform pg_advisory_xact_lock(7303, hashtext(p_room_id::text));

  v_image_id := private.lock_pending_chat_image(p_image_id, v_uid, 'room', p_room_id, null, null);

  insert into public.room_messages (room_id, user_id, body, has_image, created_at)
  values (p_room_id, v_uid, v_body, true, clock_timestamp())
  returning id into v_message_id;

  update public.chat_images
  set attached_at = now(), room_message_id = v_message_id
  where id = v_image_id;

  return private.room_message_json(v_message_id);
end;
$$;

-- DM: fotoğraf (+ isteğe bağlı metin). send_dm ile aynı kalıp ve kilit sırası:
-- gönderen (7307) → çift (7304) → arkadaşlık/engel kilit altında → spam → kayıt.
create or replace function public.send_dm_image(p_user_id uuid, p_body text, p_image_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_body text := nullif(private.clean_message_text(p_body), '');
  v_conversation_id uuid;
  v_image_id uuid;
  v_id bigint;
  v_now timestamptz;
begin
  if v_body is not null and char_length(v_body) > 500 then
    raise exception using errcode = 'P0001', message = 'message_too_long';
  end if;

  v_conversation_id := private.prepare_dm_send(v_uid, p_user_id);

  v_image_id := private.lock_pending_chat_image(
    p_image_id, v_uid, 'dm', null, least(v_uid, p_user_id), greatest(v_uid, p_user_id)
  );

  v_now := clock_timestamp();
  insert into public.dm_messages (conversation_id, sender_id, kind, body, has_image, created_at)
  values (v_conversation_id, v_uid, 'text', v_body, true, v_now)
  returning id into v_id;

  -- insert_dm ile aynı: konuşmanın son mesajı güncellenir, okuma konumu ilerletilmez.
  update public.dm_conversations
  set last_message_id = v_id, last_message_at = v_now
  where id = v_conversation_id;

  update public.chat_images
  set attached_at = now(), dm_message_id = v_id
  where id = v_image_id;

  return jsonb_build_object('conversation_id', v_conversation_id, 'message', private.dm_message_json(v_id));
end;
$$;

-- 6) Mevcut okuma fonksiyonlarına fotoğraf alanı (create or replace; önceki dosyalar değişmez) ----

-- 20261128140000_create_room_chat.sql'deki get_room_messages ile AYNI davranış; mesajlara 'image'
-- alanı eklendi (body artık null olabilir: yalnızca fotoğraf mesajı).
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
          'created_at', r.created_at,
          'image', case when r.has_image then (
            select private.chat_image_json(ci.id)
            from public.chat_images as ci
            where ci.room_message_id = r.id
          ) end
        )
        order by r.id
      ) filter (where r.rn <= 50),
      '[]'::jsonb
    )
  into v_count, v_messages
  from (
    select recent.*, row_number() over (order by recent.id desc) as rn
    from (
      select m.id, m.user_id, m.body, m.created_at, m.has_image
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

-- 20261129100000_create_direct_messages.sql'deki dm_message_json ile AYNI; 'image' alanı eklendi.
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
    ) end,
    'image', case when m.has_image then (
      select private.chat_image_json(ci.id)
      from public.chat_images as ci
      where ci.dm_message_id = m.id
    ) end
  )
  from public.dm_messages as m
  where m.id = p_message_id;
$$;

-- 20261129100000_create_direct_messages.sql'deki get_dm_overview ile AYNI; son mesaj özetine
-- 'has_image' eklendi (listede "Fotoğraf" yazmak için).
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
          'has_image', m.has_image,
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

-- 20261129100000_create_direct_messages.sql'deki report_user ile AYNI; şikâyet edilen mesajda
-- fotoğraf varsa kanıta dosya yolu ve metadata eklenir ve dosya "şikâyette saklanacak" olarak
-- işaretlenir (ileride eklenecek fiziksel temizlik bu dosyaları atlamalıdır).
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

  if p_message_id is not null then
    select jsonb_build_object(
      'message_id', m.id,
      'conversation_id', m.conversation_id,
      'kind', m.kind,
      'body', m.body,
      'room_id', m.room_id,
      'created_at', m.created_at,
      'image', case when m.has_image then (
        select jsonb_build_object(
          'image_id', ci.id,
          'path', ci.storage_path,
          'mime_type', ci.mime_type,
          'width', ci.width,
          'height', ci.height,
          'size_bytes', ci.size_bytes
        )
        from public.chat_images as ci
        where ci.dm_message_id = m.id
      ) end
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

  if p_message_id is not null then
    update public.chat_images set retained_for_report = true where dm_message_id = p_message_id;
  end if;

  return jsonb_build_object('reported', true);
end;
$$;

-- 7) İzinler --------------------------------------------------------------------------------

revoke all on function public.create_chat_image_upload(text, uuid, text, integer, integer, integer) from public, anon;
revoke all on function public.get_my_stale_chat_uploads() from public, anon;
revoke all on function public.cancel_chat_images(uuid[]) from public, anon;
revoke all on function public.send_room_image_message(uuid, text, uuid) from public, anon;
revoke all on function public.send_dm_image(uuid, text, uuid) from public, anon;
revoke all on function public.get_room_messages(uuid, bigint) from public, anon;
revoke all on function public.get_dm_overview() from public, anon;
revoke all on function public.report_user(uuid, text, text, bigint) from public, anon;

grant execute on function public.create_chat_image_upload(text, uuid, text, integer, integer, integer) to authenticated;
grant execute on function public.get_my_stale_chat_uploads() to authenticated;
grant execute on function public.cancel_chat_images(uuid[]) to authenticated;
grant execute on function public.send_room_image_message(uuid, text, uuid) to authenticated;
grant execute on function public.send_dm_image(uuid, text, uuid) to authenticated;
grant execute on function public.get_room_messages(uuid, bigint) to authenticated;
grant execute on function public.get_dm_overview() to authenticated;
grant execute on function public.report_user(uuid, text, text, bigint) to authenticated;

-- 8) Storage: özel "chat-images" bucket'ı ve politikalar --------------------------------------
-- Dosya boyutu en fazla 500 KB (512000 bayt); yalnızca WebP ve JPEG (istemci PNG'yi yeniden kodlar).
-- MIME sınırı istemcinin bildirdiği içerik türüne dayanır; gerçek dosya içeriğini doğrulamaz.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chat-images', 'chat-images', false, 512000, array['image/webp', 'image/jpeg'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Sohbet fotoğraflarını yetkili üyeler görebilir" on storage.objects;
create policy "Sohbet fotoğraflarını yetkili üyeler görebilir"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'chat-images' and private.can_read_chat_image(name));

drop policy if exists "Kullanıcı yalnızca kendi bekleyen yüklemesine dosya yükleyebilir" on storage.objects;
create policy "Kullanıcı yalnızca kendi bekleyen yüklemesine dosya yükleyebilir"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'chat-images' and private.can_upload_chat_image(name));

drop policy if exists "Kullanıcı bağlanmamış kendi sohbet fotoğrafını silebilir" on storage.objects;
create policy "Kullanıcı bağlanmamış kendi sohbet fotoğrafını silebilir"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'chat-images' and private.can_delete_chat_image(name));

-- UPDATE politikası yoktur: dosyalar üzerine yazılamaz veya taşınamaz.

-- 9) Süresi dolan kayıtların işaretlenmesi (günde bir) --------------------------------------
-- Yalnızca public.chat_images güncellenir; Storage nesneleri SQL ile silinmez (yukarıdaki açıklama).
-- Şikâyette saklanan dosyalar da işaretlenir (erişim kapanır) ama retained_for_report = true kalır.

create or replace function private.mark_expired_chat_images()
returns integer
language plpgsql
set search_path = ''
as $$
declare
  v_count integer;
begin
  update public.chat_images
  set expired_at = now()
  where expired_at is null
    and (
      (attached_at is null and created_at < now() - interval '24 hours')
      or (attached_at is not null and scope = 'room' and room_message_id is null)
      or (attached_at is not null and scope = 'dm' and dm_message_id is null)
    );
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function private.mark_expired_chat_images() from public, anon, authenticated;

do $$
begin
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise exception
      'pg_cron eklentisi etkin değil. Supabase panelinde Database → Extensions bölümünden pg_cron''u etkinleştirip bu dosyayı tekrar çalıştırın.';
  end if;

  -- Her gün 03:47 UTC (sohbet mesajı temizliğinden 30 dk sonra). Dosya tekrar çalıştırılabilir.
  perform cron.unschedule(jobid) from cron.job where jobname = 'studycircle-mark-chat-images';
  perform cron.schedule('studycircle-mark-chat-images', '47 3 * * *', 'select private.mark_expired_chat_images()');
end;
$$;

notify pgrst, 'reload schema';
