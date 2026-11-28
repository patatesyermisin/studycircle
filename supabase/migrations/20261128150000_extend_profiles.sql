-- StudyCircle: profil özelleştirme (görünen ad, kullanıcı adı, avatar, fotoğraf, ülke, biyografi)
--
-- Ön koşullar: 20261128120000_create_profiles.sql ve 20261128130000_create_study_rooms.sql
-- (private şeması ve private.require_uid) uygulanmış olmalı.
--
-- Yaklaşım
-- * Mevcut public.profiles tablosu genişletilir; yeni profil tablosu yoktur. Yeni alanların hepsi
--   isteğe bağlıdır (null); mevcut profiller değişmeden çalışmaya devam eder.
-- * Profil artık yalnızca RPC'lerle güncellenir (update_my_profile, set_my_avatar,
--   set_my_avatar_photo). Biçim kontrolü, anlaşılır hata kodları ve "yalnızca kendi profilin"
--   kuralı tek yerde uygulanır. authenticated rolünün doğrudan UPDATE izni kaldırılır.
-- * Kurallar önceki profiles migration'ı ve kayıt formuyla uyumludur:
--   - Kullanıcı adı: ^[a-z0-9_]{3,30}$ (önceki kısıt aynen geçerli; benzersiz indeks korunur).
--   - Görünen ad: önceki kısıt 1–40 karakter (btrim). Kayıt formu 2–40 ister; update_my_profile
--     de 2–40 ister (daha sıkı, çakışmaz). Trigger ile oluşan profiller (en az 1 karakter) okunmaya
--     ve gösterilmeye devam eder; yalnızca yeniden kaydederken 2 karakter gerekir.
-- * OKUMA: Önceki migration'daki "Giriş yapmış kullanıcılar profilleri görebilir" politikası ve
--   tablo düzeyindeki SELECT izni değişmez. Bu nedenle giriş yapmış her kullanıcı profiles tablosunu
--   (yeni kolonlar dahil: avatar_key, avatar_path, country_code, bio) Data API üzerinden doğrudan
--   okuyabilir. search_users'daki 20 sonuç sınırı yalnızca o RPC için geçerlidir; doğrudan SELECT
--   ile profiller sayfalanarak listelenebilir. Tabloda e-posta veya giriş bilgisi yoktur.
--   (Prototip için kabul edildi; gerçek kullanıcılardan önce yeniden değerlendirilecek.)
--
-- Profil fotoğrafı (Supabase Storage, özel "avatars" bucket'ı)
-- * Veritabanında yalnızca dosya yolu saklanır: "<kullanıcı-id>/<rastgele-uuid>.webp|jpg".
--   Her yükleme yeni bir ad alır; üzerine yazma (UPDATE) politikası yoktur.
-- * Storage nesneleri SQL ile SİLİNMEZ; silme yalnızca Storage API ile istemciden yapılır.
--   Bu dosyadaki fonksiyonlar storage.objects'i yalnızca OKUR.
-- * Profilde kullanılan fotoğraf Storage üzerinden silinemez (silme politikası). İstemci önce profili
--   yeni fotoğrafa/avatara bağlar, sonra eski dosyayı siler. Profil güncellemesi sunucuda başarılı olup
--   yanıt istemciye ulaşmasa bile, istemcinin "başarısız oldu, yeni dosyayı sil" isteği bu politika
--   nedeniyle etkisiz kalır; yeni fotoğraf korunur.
-- * Klasör başına en fazla 3 dosya. Sayım, kullanıcı başına bir transaction kilidi (advisory lock
--   7305) altında yapılır; aynı anda gönderilen yüklemeler sırayla sayılır (ayrıntı: bölüm 5).

-- 1) Ülke kodları ------------------------------------------------------------------

-- Resmî ISO 3166-1 alpha-2 kodları (249). İstemcideki liste (src/lib/countries.js) ile aynıdır.
-- Kullanıcı tarafından atanan kodlar (ör. XK) ve ZZ gibi geçersiz kodlar kabul edilmez.
create or replace function private.iso_country_codes()
returns text[]
language sql
immutable
parallel safe
set search_path = ''
as $$
  select string_to_array(
    'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS '
    'BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE '
    'EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM '
    'HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC '
    'LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA '
    'NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW '
    'SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO '
    'TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW',
    ' '
  );
$$;

revoke all on function private.iso_country_codes() from public, anon;
-- Saf bir fonksiyondur; tablo kısıtında kullanıldığı için çalıştırma izni zararsızdır.
grant execute on function private.iso_country_codes() to authenticated;

-- 2) Yeni alanlar ve kısıtlar ---------------------------------------------------------

alter table public.profiles add column if not exists avatar_key text;
alter table public.profiles add column if not exists avatar_path text;
alter table public.profiles add column if not exists country_code text;
alter table public.profiles add column if not exists bio text;

alter table public.profiles drop constraint if exists profiles_avatar_key_values;
alter table public.profiles add constraint profiles_avatar_key_values check (
  avatar_key is null
  or avatar_key in ('fox', 'owl', 'bear', 'deer', 'rabbit', 'squirrel', 'panda', 'cat', 'hedgehog', 'frog')
);

-- Dosya yolu yalnızca kullanıcının kendi klasörünü gösterebilir.
alter table public.profiles drop constraint if exists profiles_avatar_path_format;
alter table public.profiles add constraint profiles_avatar_path_format check (
  avatar_path is null
  or avatar_path ~ ('^' || id::text || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg)$')
);

alter table public.profiles drop constraint if exists profiles_avatar_single_choice;
alter table public.profiles add constraint profiles_avatar_single_choice check (
  avatar_key is null or avatar_path is null
);

alter table public.profiles drop constraint if exists profiles_country_code_format;
alter table public.profiles drop constraint if exists profiles_country_code_iso;
alter table public.profiles add constraint profiles_country_code_iso check (
  country_code is null or country_code = any (private.iso_country_codes())
);

alter table public.profiles drop constraint if exists profiles_bio_length;
alter table public.profiles add constraint profiles_bio_length check (
  bio is null or char_length(bio) between 1 and 150
);

-- Kullanıcı adıyla önek araması (LIKE 'abc%') için. Mevcut benzersiz indeks korunur.
create index if not exists profiles_username_pattern_idx
  on public.profiles (username text_pattern_ops);

-- Storage politikaları "bu dosya bir profilde kullanılıyor mu" kontrolü için.
create index if not exists profiles_avatar_path_idx
  on public.profiles (avatar_path)
  where avatar_path is not null;

-- 3) Yazma izinleri ---------------------------------------------------------------------
-- Önceki dosyada authenticated rolüne (username, display_name) kolon düzeyinde UPDATE verilmişti.
-- Hem tablo hem kolon düzeyinde açıkça geri alınır; INSERT ve DELETE zaten hiç verilmemişti.
-- Doğrulama sorgusu PROGRESS.md'dedir (has_table_privilege / has_column_privilege → false).

revoke update on table public.profiles from authenticated;
revoke update (username, display_name) on table public.profiles from authenticated;
revoke insert, delete, truncate on table public.profiles from authenticated, anon;
drop policy if exists "Kullanıcı yalnızca kendi profilini güncelleyebilir" on public.profiles;

-- 4) Yardımcı fonksiyonlar ve RPC'ler ------------------------------------------------------

create or replace function private.profile_json(p_user_id uuid)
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
    'bio', p.bio
  )
  from public.profiles as p
  where p.id = p_user_id;
$$;

-- Tek satırlık düz metin: kontrol karakterleri ve satır sonları boşluğa çevrilir,
-- art arda boşluklar teke indirilir, baş/son boşluk kırpılır.
create or replace function private.clean_single_line(p_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select btrim(regexp_replace(regexp_replace(coalesce(p_text, ''), '[\x01-\x1F\x7F]', ' ', 'g'), '\s{2,}', ' ', 'g'));
$$;

revoke all on function private.profile_json(uuid) from public, anon, authenticated;
revoke all on function private.clean_single_line(text) from public, anon, authenticated;

-- Ad, kullanıcı adı, biyografi ve ülke. Tüm alanlar her çağrıda gönderilir.
-- Kullanıcı adı küçük harfe çevrilir; baştaki "@" atılır.
-- Avatar kolonlarına dokunmaz; avatar RPC'leriyle aynı anda çalışsa da birbirini ezmez.
create or replace function public.update_my_profile(
  p_display_name text,
  p_username text,
  p_bio text,
  p_country_code text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_display_name text := private.clean_single_line(p_display_name);
  v_username text := lower(ltrim(btrim(coalesce(p_username, '')), '@'));
  v_bio text := nullif(private.clean_single_line(p_bio), '');
  v_country text := nullif(upper(btrim(coalesce(p_country_code, ''))), '');
begin
  if char_length(v_display_name) not between 2 and 40 then
    raise exception using errcode = 'P0001', message = 'display_name_invalid';
  end if;
  if v_username !~ '^[a-z0-9_]{3,30}$' then
    raise exception using errcode = 'P0001', message = 'username_invalid';
  end if;
  if v_bio is not null and char_length(v_bio) > 150 then
    raise exception using errcode = 'P0001', message = 'bio_too_long';
  end if;
  if v_country is not null and not (v_country = any (private.iso_country_codes())) then
    raise exception using errcode = 'P0001', message = 'country_invalid';
  end if;

  begin
    update public.profiles
    set display_name = v_display_name,
        username = v_username,
        bio = v_bio,
        country_code = v_country
    where id = v_uid;
  exception
    -- Benzersiz indeks eşzamanlı isteklerde de aynı adın iki kez alınmasını engeller.
    when unique_violation then
      raise exception using errcode = 'P0001', message = 'username_taken';
  end;

  if not found then
    raise exception using errcode = 'P0001', message = 'profile_not_found';
  end if;

  return private.profile_json(v_uid);
end;
$$;

-- Hazır avatar seç (null: baş harfler). Fotoğraf varsa profilden ayrılır; eski dosya yolu döner,
-- istemci dosyayı Storage API ile siler (artık bağlı olmadığı için silme politikası izin verir).
-- Profil satırı kilitlenir: fotoğraf/avatar işlemleri (ör. iki sekme) sırayla işlenir ve her biri
-- gerçek önceki yolu alır.
create or replace function public.set_my_avatar(p_avatar_key text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_key text := nullif(btrim(coalesce(p_avatar_key, '')), '');
  v_old_path text;
begin
  if v_key is not null
    and v_key not in ('fox', 'owl', 'bear', 'deer', 'rabbit', 'squirrel', 'panda', 'cat', 'hedgehog', 'frog') then
    raise exception using errcode = 'P0001', message = 'avatar_invalid';
  end if;

  select avatar_path into v_old_path from public.profiles where id = v_uid for update;
  if not found then
    raise exception using errcode = 'P0001', message = 'profile_not_found';
  end if;

  update public.profiles
  set avatar_key = v_key, avatar_path = null
  where id = v_uid;

  return jsonb_build_object('profile', private.profile_json(v_uid), 'old_path', v_old_path);
end;
$$;

-- Yüklenmiş fotoğrafı profile bağla. Dosya kullanıcının klasöründe olmalı ve Storage'da
-- gerçekten bulunmalı. Eski dosya yolu döner; istemci eski dosyayı siler.
create or replace function public.set_my_avatar_photo(p_path text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_old_path text;
begin
  if p_path is null
    or p_path !~ ('^' || v_uid::text || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg)$') then
    raise exception using errcode = 'P0001', message = 'avatar_invalid';
  end if;

  if not exists (
    select 1 from storage.objects where bucket_id = 'avatars' and name = p_path
  ) then
    raise exception using errcode = 'P0001', message = 'avatar_file_missing';
  end if;

  select avatar_path into v_old_path from public.profiles where id = v_uid for update;
  if not found then
    raise exception using errcode = 'P0001', message = 'profile_not_found';
  end if;

  update public.profiles
  set avatar_path = p_path, avatar_key = null
  where id = v_uid;

  return jsonb_build_object(
    'profile', private.profile_json(v_uid),
    'old_path', case when v_old_path is distinct from p_path then v_old_path end
  );
end;
$$;

revoke all on function public.update_my_profile(text, text, text, text) from public, anon;
revoke all on function public.set_my_avatar(text) from public, anon;
revoke all on function public.set_my_avatar_photo(text) from public, anon;
grant execute on function public.update_my_profile(text, text, text, text) to authenticated;
grant execute on function public.set_my_avatar(text) to authenticated;
grant execute on function public.set_my_avatar_photo(text) to authenticated;

-- 5) Storage: özel "avatars" bucket'ı ve politikalar ---------------------------------------
-- * Özel bucket: dosyalara yalnızca imzalı (signed) URL ile, oturum açmış kullanıcılar erişir.
-- * Boyut sınırı 1 MB: istemci fotoğrafı yüklemeden önce en fazla 512x512 piksele küçültüp
--   sıkıştırır (hedef 100–200 KB). Orijinal dosya için 5 MB sınırı istemcide uygulanır.
-- * Yalnızca JPEG, PNG ve WebP. SVG ve diğer türler Storage tarafından reddedilir.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 1048576, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Yükleme kotası (klasörde en fazla 3 dosya: mevcut fotoğraf + yeni fotoğraf + olası yarım yükleme).
-- * Kullanıcı başına transaction kilidi (7305) alınır ve sayım kilitten SONRA yeni bir anlık
--   görüntüyle yapılır (fonksiyon VOLATILE). Aynı kullanıcının eşzamanlı yüklemeleri bu nedenle
--   sırayla sayılır: biri commit edilince diğeri onu görür.
-- * Kilit, Storage'ın nesne satırını eklediği transaction bitene kadar tutulur. Bu, Storage API'nin
--   nesne satırını tek bir transaction içinde eklemesine dayanır; Storage'ın iç işleyişi bu projede
--   doğrulanmadı. Bu nedenle kota "en iyi çaba" olarak belgelenir: aşılırsa bile istemci bir sonraki
--   yüklemeden önce kullanılmayan dosyaları siler ve dosya başına 1 MB sınırı geçerlidir.
-- * Kilit yalnızca bu fonksiyonda alınır; başka hiçbir kilidi beklerken tutulmaz.
create or replace function private.avatar_upload_allowed(p_uid uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(7305, hashtext(p_uid::text));
  return (
    select count(*) < 3
    from storage.objects
    where bucket_id = 'avatars'
      and name like p_uid::text || '/%'
  );
end;
$$;

-- Önceki taslakta kullanılan sayım fonksiyonu (uygulanmadıysa yoktur).
drop function if exists private.avatar_file_count(uuid);

revoke all on function private.avatar_upload_allowed(uuid) from public, anon, authenticated;
grant execute on function private.avatar_upload_allowed(uuid) to authenticated;

-- Okuma: kendi klasörün (kullanılmayan dosyaları listeleyip silebilmek için) veya bir profilde
-- kullanılan fotoğraf. Yüklenip profile bağlanmamış başkasına ait dosyalar görülemez.
drop policy if exists "Avatar fotoğrafları görülebilir" on storage.objects;
create policy "Avatar fotoğrafları görülebilir"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'avatars'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (select 1 from public.profiles as p where p.avatar_path = storage.objects.name)
    )
  );

-- Yükleme: yalnızca kendi klasörüne, beklenen dosya adı biçimiyle, kota içinde.
drop policy if exists "Kullanıcı kendi avatar fotoğrafını yükleyebilir" on storage.objects;
create policy "Kullanıcı kendi avatar fotoğrafını yükleyebilir"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and name ~ '^[0-9a-f-]{36}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg)$'
    and private.avatar_upload_allowed((select auth.uid()))
  );

-- Silme: yalnızca kendi klasörü ve yalnızca profilinde KULLANILMAYAN dosyalar.
-- Kullanılan fotoğrafı silmek için önce set_my_avatar ile profilden ayrılmalıdır.
drop policy if exists "Kullanıcı kendi avatar fotoğrafını silebilir" on storage.objects;
create policy "Kullanıcı kendi avatar fotoğrafını silebilir"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not exists (select 1 from public.profiles as p where p.avatar_path = storage.objects.name)
  );

-- UPDATE (üzerine yazma/taşıma) politikası yoktur: her yükleme yeni dosya adıyla yapılır.
--
-- Bilinen sınır (belgelendi): kullanıcının KENDİSİ, set_my_avatar_photo ile bir dosyayı bağlarken
-- aynı dosyayı eşzamanlı olarak Storage API'den silerse, silme isteği bağlanma commit edilmeden önce
-- başladıysa dosya silinebilir. Uygulama bu iki isteği aynı dosya için hiçbir zaman eşzamanlı
-- göndermez; sonuç yalnızca kullanıcının kendi avatarını etkiler ve arayüz baş harflere/hazır
-- avatara düşer.

notify pgrst, 'reload schema';
