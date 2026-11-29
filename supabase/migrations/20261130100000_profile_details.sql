-- StudyCircle: gelişmiş profil (roller, eğitim, mesleki bilgiler, diller) ve görünürlük ayarları
--
-- Ön koşullar (uygulanmış olmalı): 20261128150000_extend_profiles.sql,
--   20261128150100_create_friendships.sql, 20261129100000_create_direct_messages.sql
-- Uygulama sırası: ÖNCE bu dosya, SONRA 20261130100100_global_lobby_search.sql.
--
-- Veri modeli ve gizlilik
-- * public.profiles giriş yapmış herkese DOĞRUDAN okunabilir (önceki karar). Gizlenebilir yeni
--   bilgiler bu yüzden profiles tablosuna EKLENMEZ; Data API'ye açık olmayan private.profile_details
--   tablosunda tutulur (RLS açık, hiçbir API rolüne izin yok). Okuma ve yazma yalnızca RPC'lerle.
-- * İkinci bir profil sistemi yoktur: profile_details, profiles satırına bağlı (user_id) ek alanlardır.
-- * Her bilgi grubunun ayrı görünürlüğü vardır; VARSAYILAN 'only_me' (yalnızca ben):
--     roles_visibility      → roller
--     education_visibility  → eğitim seviyesi ve bölüm
--     school_visibility     → üniversite / okul adı
--     grade_visibility      → sınıf / eğitim dönemi (eğitim seviyesi de görünürse gösterilir)
--     work_visibility       → şirket ve uzmanlık alanı
--     languages_visibility  → konuşulan diller
--   Değerler: 'only_me' | 'friends' (karşılıklı arkadaşlar) | 'everyone' (giriş yapmış herkes;
--   yalnızca bu düzey lobi dağılımlarında ve filtrelerinde kullanılır).
-- * Gizlilik sunucuda uygulanır: get_user_profile görünürlüğe uymayan alanları yanıta HİÇ koymaz.
-- * Reşit olmayanlar: yaş doğrulama sistemi YOKTUR. Korumacı varsayım olarak eğitim seviyesi
--   'middle_school' (ortaokul) veya 'high_school' (lise) ise okul adı ve sınıf bilgisi en fazla
--   'friends' düzeyinde paylaşılabilir (sunucu 'everyone'ı 'friends'e indirir; tablo kısıtı da
--   engeller) ve bu bilgiler hiçbir zaman lobi dağılımlarına, aramaya veya filtrelere girmez.
--   Bu bir yaş doğrulaması DEĞİLDİR; yaşını veya seviyesini farklı beyan eden kullanıcıyı korumaz.
-- * Ülke (public.profiles.country_code) bu tabloya taşınmadı ve HERKESE AÇIK kalır: giriş yapmış
--   herkes doğrudan okuyabilir, görünürlük ayarı yoktur (kullanıcı ülkeyi boş bırakabilir).
-- * Roller ve kurum bilgileri kullanıcı beyanıdır; doğrulanmış unvan veya yetki anlamına gelmez.
-- * Kurum adları eşleştirme için normalleştirilir (university_key, company_key): Türkçe karakterler
--   sadeleştirilir, küçük harfe çevrilir, noktalama ve fazla boşluk atılır, "üniversitesi",
--   "university", "inc", "ltd" gibi genel ekler çıkarılır. Kısaltma ile uzun ad (ör. "ODTÜ" ile
--   "Orta Doğu Teknik Üniversitesi") eşleşmez; harici kurum API'si kullanılmaz.

-- 1) Seçenek listeleri (istemcideki src/lib/profileOptions.js ile AYNI olmalı) ----------------

create or replace function private.role_codes()
returns text[]
language sql
immutable
parallel safe
set search_path = ''
as $$
  select array['student', 'teacher', 'academic', 'researcher', 'entrepreneur', 'employee',
               'ceo_founder', 'freelancer', 'graduate', 'other'];
$$;

-- ISO 639-1 dil kodları (profil dilleri ve lobi çalışma dili için ortak liste).
create or replace function private.language_codes()
returns text[]
language sql
immutable
parallel safe
set search_path = ''
as $$
  select string_to_array(
    'tr en de fr es it pt ru ar fa ku az ka hy el bg ro hu pl cs sk uk sr hr bs sq mk sl nl sv no da '
    'fi is et lv lt he hi ur bn pa ta te ml mr gu id ms th vi zh ja ko sw am ha yo zu tl kk uz ky tk mn',
    ' '
  );
$$;

create or replace function private.visibility_codes()
returns text[]
language sql
immutable
parallel safe
set search_path = ''
as $$
  select array['only_me', 'friends', 'everyone'];
$$;

-- Eğitim seviyesine göre izin verilen sınıf/dönem kodları. 'graduate' (mezun) ve 'other' için
-- sınıf yoktur (null). Uluslararası sistemler için seviyeler genel tutulmuştur.
create or replace function private.education_stage_codes(p_level text)
returns text[]
language sql
immutable
parallel safe
set search_path = ''
as $$
  select case p_level
    when 'middle_school' then array['grade_5', 'grade_6', 'grade_7', 'grade_8']
    when 'high_school' then array['prep', 'grade_9', 'grade_10', 'grade_11', 'grade_12']
    when 'associate' then array['prep', 'year_1', 'year_2']
    when 'bachelor' then array['prep', 'year_1', 'year_2', 'year_3', 'year_4', 'year_5', 'year_6']
    when 'master' then array['coursework', 'thesis']
    when 'doctorate' then array['coursework', 'qualification', 'thesis']
    else array[]::text[]
  end;
$$;

create or replace function private.education_level_codes()
returns text[]
language sql
immutable
parallel safe
set search_path = ''
as $$
  select array['middle_school', 'high_school', 'associate', 'bachelor', 'master', 'doctorate', 'graduate', 'other'];
$$;

-- Reşit olmayabilecek kullanıcılar için korumacı seviyeler (okul/sınıf herkese açılmaz).
create or replace function private.is_protected_education_level(p_level text)
returns boolean
language sql
immutable
parallel safe
set search_path = ''
as $$
  select coalesce(p_level in ('middle_school', 'high_school'), false);
$$;

-- Kurum adı eşleştirme anahtarı.
create or replace function private.normalize_institution(p_name text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  with base as (
    select btrim(regexp_replace(
      regexp_replace(
        lower(translate(coalesce(p_name, ''), 'ÇĞİIÖŞÜÂÎÛçğıöşüâîû', 'CGIIOSUAIUcgiosuaiu')),
        '[^a-z0-9]+', ' ', 'g'),
      '\s+', ' ', 'g')) as key
  ),
  stripped as (
    select btrim(regexp_replace(
      regexp_replace(key,
        '\m(universitesi|universite|university|univ|uni|inc|ltd|sti|as|gmbh|llc|corp|corporation|company|co)\M',
        ' ', 'g'),
      '\s+', ' ', 'g')) as key
    from base
  )
  select nullif(case when stripped.key = '' then base.key else stripped.key end, '')
  from base, stripped;
$$;

-- Yalnızca sunucu fonksiyonları ve tablo kısıtları kullanır; API rollerine açılmaz.
revoke all on function private.role_codes() from public, anon, authenticated;
revoke all on function private.language_codes() from public, anon, authenticated;
revoke all on function private.visibility_codes() from public, anon, authenticated;
revoke all on function private.education_stage_codes(text) from public, anon, authenticated;
revoke all on function private.education_level_codes() from public, anon, authenticated;
revoke all on function private.is_protected_education_level(text) from public, anon, authenticated;
revoke all on function private.normalize_institution(text) from public, anon, authenticated;

-- 2) Tablo --------------------------------------------------------------------------------

create table if not exists private.profile_details (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  roles text[] not null default '{}',
  roles_visibility text not null default 'only_me',
  education_level text,
  education_stage text,
  department text,
  education_visibility text not null default 'only_me',
  university text,
  university_key text,
  school_visibility text not null default 'only_me',
  grade_visibility text not null default 'only_me',
  company text,
  company_key text,
  expertise text,
  work_visibility text not null default 'only_me',
  languages text[] not null default '{}',
  languages_visibility text not null default 'only_me',
  updated_at timestamptz not null default now(),
  constraint profile_details_roles check (cardinality(roles) <= 3 and roles <@ private.role_codes()),
  constraint profile_details_languages check (cardinality(languages) <= 10 and languages <@ private.language_codes()),
  constraint profile_details_level check (education_level is null or education_level = any (private.education_level_codes())),
  constraint profile_details_stage check (
    education_stage is null or education_stage = any (private.education_stage_codes(education_level))
  ),
  constraint profile_details_visibility check (
    roles_visibility = any (private.visibility_codes())
    and education_visibility = any (private.visibility_codes())
    and school_visibility = any (private.visibility_codes())
    and grade_visibility = any (private.visibility_codes())
    and work_visibility = any (private.visibility_codes())
    and languages_visibility = any (private.visibility_codes())
  ),
  -- Ortaokul/lise: okul ve sınıf herkese açılamaz.
  constraint profile_details_protected_levels check (
    not private.is_protected_education_level(education_level)
    or (school_visibility <> 'everyone' and grade_visibility <> 'everyone')
  ),
  constraint profile_details_text_lengths check (
    (university is null or char_length(university) between 2 and 80)
    and (company is null or char_length(company) between 2 and 80)
    and (department is null or char_length(department) between 2 and 80)
    and (expertise is null or char_length(expertise) between 2 and 80)
  )
);

comment on table private.profile_details is
  'Gelişmiş profil bilgileri ve görünürlük ayarları. Data API''ye kapalı; erişim yalnızca RPC ile.';

alter table private.profile_details enable row level security;
revoke all on table private.profile_details from public, anon, authenticated;

-- 3) Yardımcı: izleyiciye göre görünürlük ------------------------------------------------------

-- p_relation: private.friend_relation sonucu ('self' | 'friends' | ...).
create or replace function private.detail_visible(p_visibility text, p_relation text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select p_relation = 'self'
    or p_visibility = 'everyone'
    or (p_visibility = 'friends' and p_relation = 'friends');
$$;

-- İzleyiciye göre süzülmüş ayrıntılar. Görünmeyen alanlar yanıtta HİÇ yer almaz (null değil, yok).
-- Engel varsa (iki yönlü) yalnızca kendi profilin dışında hiçbir ayrıntı dönmez.
create or replace function private.profile_details_json(p_viewer uuid, p_user_id uuid)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_relation text := private.friend_relation(p_viewer, p_user_id);
  v_row private.profile_details%rowtype;
  v_result jsonb := '{}'::jsonb;
  v_education boolean;
begin
  select * into v_row from private.profile_details where user_id = p_user_id;
  if not found then
    return v_result;
  end if;
  if v_relation <> 'self' and private.is_blocked_between(p_viewer, p_user_id) then
    return v_result;
  end if;

  if private.detail_visible(v_row.roles_visibility, v_relation) and cardinality(v_row.roles) > 0 then
    v_result := v_result || jsonb_build_object('roles', to_jsonb(v_row.roles));
  end if;

  v_education := private.detail_visible(v_row.education_visibility, v_relation);
  if v_education and v_row.education_level is not null then
    v_result := v_result || jsonb_build_object('education_level', v_row.education_level);
  end if;
  if v_education and v_row.department is not null then
    v_result := v_result || jsonb_build_object('department', v_row.department);
  end if;
  -- Sınıf yalnızca eğitim seviyesiyle birlikte anlamlıdır: ikisi de görünürse gösterilir.
  if v_education and private.detail_visible(v_row.grade_visibility, v_relation) and v_row.education_stage is not null then
    v_result := v_result || jsonb_build_object('education_stage', v_row.education_stage);
  end if;
  if private.detail_visible(v_row.school_visibility, v_relation) and v_row.university is not null then
    v_result := v_result || jsonb_build_object('university', v_row.university);
  end if;

  if private.detail_visible(v_row.work_visibility, v_relation) then
    if v_row.company is not null then
      v_result := v_result || jsonb_build_object('company', v_row.company);
    end if;
    if v_row.expertise is not null then
      v_result := v_result || jsonb_build_object('expertise', v_row.expertise);
    end if;
  end if;

  if private.detail_visible(v_row.languages_visibility, v_relation) and cardinality(v_row.languages) > 0 then
    v_result := v_result || jsonb_build_object('languages', to_jsonb(v_row.languages));
  end if;

  return v_result;
end;
$$;

revoke all on function private.detail_visible(text, text) from public, anon, authenticated;
revoke all on function private.profile_details_json(uuid, uuid) from public, anon, authenticated;

-- 4) RPC'ler ------------------------------------------------------------------------------

-- Kendi ayrıntıların (tüm alanlar ve görünürlük ayarları). Kayıt yoksa varsayılanlar döner.
create or replace function public.get_my_profile_details()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_row private.profile_details%rowtype;
begin
  select * into v_row from private.profile_details where user_id = v_uid;

  return jsonb_build_object(
    'roles', to_jsonb(coalesce(v_row.roles, '{}')),
    'roles_visibility', coalesce(v_row.roles_visibility, 'only_me'),
    'education_level', v_row.education_level,
    'education_stage', v_row.education_stage,
    'department', v_row.department,
    'education_visibility', coalesce(v_row.education_visibility, 'only_me'),
    'university', v_row.university,
    'school_visibility', coalesce(v_row.school_visibility, 'only_me'),
    'grade_visibility', coalesce(v_row.grade_visibility, 'only_me'),
    'company', v_row.company,
    'expertise', v_row.expertise,
    'work_visibility', coalesce(v_row.work_visibility, 'only_me'),
    'languages', to_jsonb(coalesce(v_row.languages, '{}')),
    'languages_visibility', coalesce(v_row.languages_visibility, 'only_me')
  );
end;
$$;

-- Ayrıntıları kaydet (tüm alanlar her çağrıda gönderilir; boş = kaldır). Seçenekler, seviye/sınıf
-- uyumu ve görünürlükler sunucuda doğrulanır. Geçersiz sınıf (seviyeyle uyumsuz) temizlenir.
-- Ortaokul/lise düzeyinde okul ve sınıf görünürlüğü 'everyone' ise 'friends'e indirilir.
create or replace function public.update_my_profile_details(p_details jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_roles text[];
  v_languages text[];
  v_level text := nullif(btrim(coalesce(p_details ->> 'education_level', '')), '');
  v_stage text := nullif(btrim(coalesce(p_details ->> 'education_stage', '')), '');
  v_department text := nullif(private.clean_single_line(p_details ->> 'department'), '');
  v_university text := nullif(private.clean_single_line(p_details ->> 'university'), '');
  v_company text := nullif(private.clean_single_line(p_details ->> 'company'), '');
  v_expertise text := nullif(private.clean_single_line(p_details ->> 'expertise'), '');
  v_roles_vis text := coalesce(p_details ->> 'roles_visibility', 'only_me');
  v_education_vis text := coalesce(p_details ->> 'education_visibility', 'only_me');
  v_school_vis text := coalesce(p_details ->> 'school_visibility', 'only_me');
  v_grade_vis text := coalesce(p_details ->> 'grade_visibility', 'only_me');
  v_work_vis text := coalesce(p_details ->> 'work_visibility', 'only_me');
  v_languages_vis text := coalesce(p_details ->> 'languages_visibility', 'only_me');
begin
  if p_details is null or jsonb_typeof(p_details) <> 'object' then
    raise exception using errcode = 'P0001', message = 'profile_details_invalid';
  end if;

  if jsonb_typeof(coalesce(p_details -> 'roles', '[]'::jsonb)) <> 'array'
    or jsonb_typeof(coalesce(p_details -> 'languages', '[]'::jsonb)) <> 'array' then
    raise exception using errcode = 'P0001', message = 'profile_details_invalid';
  end if;

  select coalesce(array_agg(distinct value), '{}') into v_roles
  from jsonb_array_elements_text(coalesce(p_details -> 'roles', '[]'::jsonb));
  select coalesce(array_agg(distinct value), '{}') into v_languages
  from jsonb_array_elements_text(coalesce(p_details -> 'languages', '[]'::jsonb));

  if cardinality(v_roles) > 3 then
    raise exception using errcode = 'P0001', message = 'too_many_roles';
  end if;
  if not (v_roles <@ private.role_codes()) then
    raise exception using errcode = 'P0001', message = 'roles_invalid';
  end if;
  if cardinality(v_languages) > 10 or not (v_languages <@ private.language_codes()) then
    raise exception using errcode = 'P0001', message = 'languages_invalid';
  end if;
  if v_level is not null and not (v_level = any (private.education_level_codes())) then
    raise exception using errcode = 'P0001', message = 'education_invalid';
  end if;
  -- Seviyeyle uyumsuz sınıf temizlenir (seviye değiştiğinde eski sınıf geçersiz kalır).
  if v_stage is not null and not (v_stage = any (private.education_stage_codes(v_level))) then
    v_stage := null;
  end if;
  if not (array[v_roles_vis, v_education_vis, v_school_vis, v_grade_vis, v_work_vis, v_languages_vis]
          <@ private.visibility_codes()) then
    raise exception using errcode = 'P0001', message = 'visibility_invalid';
  end if;
  if (v_university is not null and char_length(v_university) not between 2 and 80)
    or (v_company is not null and char_length(v_company) not between 2 and 80)
    or (v_department is not null and char_length(v_department) not between 2 and 80)
    or (v_expertise is not null and char_length(v_expertise) not between 2 and 80) then
    raise exception using errcode = 'P0001', message = 'profile_text_invalid';
  end if;

  -- Korumacı varsayım (yaş doğrulaması yok): ortaokul/lise düzeyinde okul ve sınıf herkese açılmaz.
  if private.is_protected_education_level(v_level) then
    if v_school_vis = 'everyone' then v_school_vis := 'friends'; end if;
    if v_grade_vis = 'everyone' then v_grade_vis := 'friends'; end if;
  end if;

  insert into private.profile_details as d (
    user_id, roles, roles_visibility, education_level, education_stage, department, education_visibility,
    university, university_key, school_visibility, grade_visibility, company, company_key, expertise,
    work_visibility, languages, languages_visibility, updated_at
  )
  values (
    v_uid, v_roles, v_roles_vis, v_level, v_stage, v_department, v_education_vis,
    v_university, private.normalize_institution(v_university), v_school_vis, v_grade_vis,
    v_company, private.normalize_institution(v_company), v_expertise,
    v_work_vis, v_languages, v_languages_vis, now()
  )
  on conflict (user_id) do update
  set roles = excluded.roles,
      roles_visibility = excluded.roles_visibility,
      education_level = excluded.education_level,
      education_stage = excluded.education_stage,
      department = excluded.department,
      education_visibility = excluded.education_visibility,
      university = excluded.university,
      university_key = excluded.university_key,
      school_visibility = excluded.school_visibility,
      grade_visibility = excluded.grade_visibility,
      company = excluded.company,
      company_key = excluded.company_key,
      expertise = excluded.expertise,
      work_visibility = excluded.work_visibility,
      languages = excluded.languages,
      languages_visibility = excluded.languages_visibility,
      updated_at = excluded.updated_at;

  return public.get_my_profile_details();
end;
$$;

-- 20261129100000_create_direct_messages.sql'deki get_user_profile ile AYNI davranış; yanıta
-- izleyiciye göre süzülmüş 'details' eklendi (görünmeyen alanlar yanıtta yer almaz).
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
    'can_message', v_relation = 'friends' and not private.is_blocked_between(v_uid, p_user_id),
    'details', private.profile_details_json(v_uid, p_user_id)
  );
end;
$$;

revoke all on function public.get_my_profile_details() from public, anon;
revoke all on function public.update_my_profile_details(jsonb) from public, anon;
revoke all on function public.get_user_profile(uuid) from public, anon;
grant execute on function public.get_my_profile_details() to authenticated;
grant execute on function public.update_my_profile_details(jsonb) to authenticated;
grant execute on function public.get_user_profile(uuid) to authenticated;

notify pgrst, 'reload schema';
