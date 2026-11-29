-- StudyCircle: lobi çalışma dili, global lobi araması, filtreler ve katılımcı dağılımları
--
-- Ön koşul: 20261130100000_profile_details.sql uygulanmış olmalı (bu dosya ONDAN SONRA çalıştırılır).
--
-- Kurallar
-- * Lobi dili (rooms.language) lobiyi kuranın seçtiği çalışma dilidir; katılımcıların ülkesinden
--   veya profil dillerinden bağımsızdır. Eski lobilerde null kalır ("Belirtilmemiş"); sahte dil
--   atanmaz. İsteğe bağlıdır.
-- * Arama ve filtreler YALNIZCA herkese açık ve kapanmamış lobileri kapsar. Davetli (private)
--   lobiler hiçbir koşulda sonuçlara, dağılımlara veya seçeneklere girmez.
-- * Dağılımlar sunucuda, tek sorguda, lobi başına ayrı istek olmadan hesaplanır. Profil verisi
--   lobi tablolarına kopyalanmaz; her çağrıda private.profile_details'ten okunur.
-- * Gizlilik (dağılım, arama ve filtrelerde aynı kurallar):
--   - Yalnızca görünürlüğü 'everyone' olan bilgiler kullanılır ('friends' ve 'only_me' asla).
--   - Ortaokul/lise düzeyindeki kullanıcıların okul adı ve sınıfı hiçbir zaman kullanılmaz.
--   - Küçük grup kuralı: bir üniversite, şirket veya sınıf değeri yalnızca lobinin en az 3 aktif
--     üyesi varsa VE o değeri en az 2 kişi paylaşıyorsa gösterilir (tek kişilik değer gizlenir).
--   - Filtre, metin araması ve filtre seçenekleri yalnızca GÖSTERİLEN dağılımlar üzerinden
--     eşleşir; gizli veya küçük grupta saklanan bir bilgi filtreyle yoklanamaz.
--   - Bu kural TAM ANONİMLİK SAĞLAMAZ: lobiye girip çıkan kişiler veya katılımcıları tanıyan biri
--     dağılım değişimlerinden çıkarım yapabilir. Yalnızca "Herkes" seçilmiş bilgiler kullanılır.
-- * Yaş doğrulaması YOKTUR; ortaokul/lise koruması kullanıcının beyan ettiği seviyeye dayanır.
--   - Çağıranla arasında engel olan (iki yönlü) kullanıcıların bilgileri dağılımlara katılmaz.
-- * Ülke profillerde zaten herkese açıktır (public.profiles; giriş yapmış herkes doğrudan
--   okuyabilir, görünürlük ayarı yoktur); ülke dağılımı bu yüzden her lobi boyutunda gösterilir.
-- * Yük: en yeni 200 açık lobi değerlendirilir (lobi başına en fazla 20 üye), en fazla 50 lobi
--   döner; seçenek listeleri boyut başına en fazla 100 değerdir.

-- 1) Lobi dili ------------------------------------------------------------------------------

alter table public.rooms add column if not exists language text;

alter table public.rooms drop constraint if exists rooms_language_values;
alter table public.rooms add constraint rooms_language_values
  check (language is null or language = any (private.language_codes()));

comment on column public.rooms.language is
  'Lobinin çalışma dili (ISO 639-1). Null: belirtilmemiş (eski lobiler).';

-- 20261128130000_create_study_rooms.sql'deki room_json ile AYNI; 'language' eklendi.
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
    'language', r.language,
    'created_by', r.created_by,
    'owner_display_name', p.display_name,
    'owner_username', p.username
  )
  from public.rooms as r
  join public.profiles as p on p.id = r.created_by
  where r.id = p_room_id;
$$;

revoke all on function private.room_json(uuid) from public, anon, authenticated;

-- create_room'un dil parametreli sürümü. Gövde 5 parametreli sürümle AYNIDIR (kilit kalıbı:
-- kullanıcı kilidi → kendi zaman aşımı kontrolü → işlem); yalnızca dil doğrulanıp kaydedilir.
-- Eski 5 parametreli sürüm geriye dönük uyumluluk için durur (dil null kaydeder).
create or replace function public.create_room(
  p_name text,
  p_topic text,
  p_description text,
  p_capacity integer,
  p_visibility text,
  p_language text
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
  v_language text := nullif(lower(btrim(coalesce(p_language, ''))), '');
begin
  perform private.lock_user(v_uid);
  perform private.expire_user_if_stale(v_uid, true);

  if exists (select 1 from public.room_members where user_id = v_uid and left_at is null) then
    raise exception using errcode = 'P0001', message = 'already_in_room';
  end if;

  if p_visibility is null or p_visibility not in ('public', 'private')
    or p_capacity is null or p_capacity < 2 or p_capacity > 20
    or (v_language is not null and not (v_language = any (private.language_codes()))) then
    raise exception using errcode = 'P0001', message = 'invalid_input';
  end if;

  insert into public.rooms (name, topic, description, capacity, visibility, language, created_by)
  values (
    btrim(p_name),
    btrim(p_topic),
    nullif(btrim(coalesce(p_description, '')), ''),
    p_capacity,
    p_visibility,
    v_language,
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

-- 2) Global arama ----------------------------------------------------------------------------

-- p_search: lobi adı, konu veya GÖSTERİLEN üniversite/şirket adlarında arar.
-- p_filters (hepsi isteğe bağlı, aynı anda kullanılabilir):
--   language        → lobi dili kodu; 'unspecified' = dili belirtilmemiş lobiler
--   country         → katılımcı ülke kodu (ISO 3166-1 alpha-2)
--   university      → üniversite adı (normalleştirilerek eşleşir)
--   company         → şirket adı (normalleştirilerek eşleşir)
--   role            → rol kodu
--   education_level → eğitim seviyesi kodu
--   education_stage → '<seviye>:<sınıf>' (ör. 'bachelor:year_2')
--   topic           → çalışma konusu (içerir araması)
--   min_free        → en az boş yer (1–20)
-- Filtreler lobi genelindeki dağılım üzerinden eşleşir: lobide o değere sahip en az bir
-- (bilgisini herkese açık paylaşan) katılımcı varsa lobi eşleşir.
-- Yanıt: { total, rooms: [...en fazla 50], facets: { boyut: [{ key, label, rooms }] } }
create or replace function public.search_public_rooms(p_search text default null, p_filters jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_filters jsonb := coalesce(p_filters, '{}'::jsonb);
  v_search text := nullif(btrim(left(coalesce(p_search, ''), 60)), '');
  v_pattern text;
  v_search_key text;
  v_language text;
  v_country text;
  v_university text;
  v_company text;
  v_role text;
  v_level text;
  v_stage text;
  v_topic text;
  v_min_free integer;
  v_result jsonb;
begin
  if jsonb_typeof(v_filters) <> 'object' then
    raise exception using errcode = 'P0001', message = 'invalid_input';
  end if;

  v_language := nullif(lower(btrim(left(coalesce(v_filters ->> 'language', ''), 20))), '');
  v_country := nullif(upper(btrim(left(coalesce(v_filters ->> 'country', ''), 2))), '');
  v_university := private.normalize_institution(left(v_filters ->> 'university', 80));
  v_company := private.normalize_institution(left(v_filters ->> 'company', 80));
  v_role := nullif(btrim(left(coalesce(v_filters ->> 'role', ''), 30)), '');
  v_level := nullif(btrim(left(coalesce(v_filters ->> 'education_level', ''), 30)), '');
  v_stage := nullif(btrim(left(coalesce(v_filters ->> 'education_stage', ''), 60)), '');
  v_topic := nullif(btrim(left(coalesce(v_filters ->> 'topic', ''), 60)), '');
  if coalesce(v_filters ->> 'min_free', '') ~ '^[0-9]{1,2}$' then
    v_min_free := least(greatest((v_filters ->> 'min_free')::integer, 1), 20);
  end if;

  if v_search is not null then
    v_pattern := '%' || replace(replace(replace(v_search, '\', '\\'), '%', '\%'), '_', '\_') || '%';
    v_search_key := private.normalize_institution(v_search);
  end if;
  if v_topic is not null then
    v_topic := '%' || replace(replace(replace(v_topic, '\', '\\'), '%', '\%'), '_', '\_') || '%';
  end if;

  -- Kopmuş kullanıcı temizliği burada YAPILMAZ: pg_cron dakikada bir aynı temizliği çalıştırır
  -- (20261128130200_schedule_stale_cleanup.sql → private.cleanup_stale_all). Arama salt okunurdur;
  -- üye sayıları en fazla ~1 dk gecikmeli olabilir. Katılma RPC'leri kapasiteyi kendisi doğrular.

  with open_rooms as (
    select r.id, r.name, r.topic, r.description, r.capacity, r.language, r.created_at, r.created_by,
      (select count(*)::integer from public.room_members as rm
        where rm.room_id = r.id and rm.left_at is null) as member_count
    from public.rooms as r
    where r.visibility = 'public'
      and r.closed_at is null
    order by r.created_at desc
    limit 200
  ),
  members as (
    select m.room_id, m.user_id, p.country_code, d.roles, d.roles_visibility,
      d.education_level, d.education_stage, d.education_visibility, d.grade_visibility,
      d.university, d.university_key, d.school_visibility,
      d.company, d.company_key, d.work_visibility
    from open_rooms as o
    join public.room_members as m on m.room_id = o.id and m.left_at is null
    join public.profiles as p on p.id = m.user_id
    left join private.profile_details as d on d.user_id = m.user_id
    where not exists (
      select 1 from public.user_blocks as b
      where (b.blocker_id = v_uid and b.blocked_id = m.user_id)
         or (b.blocker_id = m.user_id and b.blocked_id = v_uid)
    )
  ),
  facts as (
    select room_id, user_id, 'country'::text as dim, country_code as key, country_code as label
    from members where country_code is not null
    union all
    select mb.room_id, mb.user_id, 'role', rc.code, rc.code
    from members as mb cross join lateral unnest(mb.roles) as rc(code)
    where mb.roles_visibility = 'everyone'
    union all
    select room_id, user_id, 'education_level', education_level, education_level
    from members where education_visibility = 'everyone' and education_level is not null
    union all
    select room_id, user_id, 'education_stage', education_level || ':' || education_stage,
      education_level || ':' || education_stage
    from members
    where education_visibility = 'everyone' and grade_visibility = 'everyone'
      and education_stage is not null
      and not private.is_protected_education_level(education_level)
    union all
    select room_id, user_id, 'university', university_key, university
    from members
    where school_visibility = 'everyone' and university_key is not null
      and not private.is_protected_education_level(education_level)
    union all
    select room_id, user_id, 'company', company_key, company
    from members where work_visibility = 'everyone' and company_key is not null
  ),
  buckets as (
    select f.room_id, f.dim, f.key,
      mode() within group (order by f.label) as label,
      count(distinct f.user_id)::integer as n
    from facts as f
    group by f.room_id, f.dim, f.key
  ),
  -- Küçük grup kuralı uygulanmış, gösterilebilir dağılımlar. Dağılım kartları, metin araması,
  -- filtreler ve filtre seçenekleri (facets) YALNIZCA bu kümeyi kullanır.
  -- Üniversite, şirket ve sınıf: lobide en az 3 aktif üye VE o değerde en az 2 kişi.
  visible as (
    select b.*
    from buckets as b
    join open_rooms as o on o.id = b.room_id
    where b.dim in ('country', 'role', 'education_level')
       or (b.dim in ('university', 'company', 'education_stage') and o.member_count >= 3 and b.n >= 2)
  ),
  matched as (
    select o.*
    from open_rooms as o
    where (v_language is null
           or (v_language = 'unspecified' and o.language is null)
           or o.language = v_language)
      and (v_topic is null or o.topic ilike v_topic)
      and (v_min_free is null or o.capacity - o.member_count >= v_min_free)
      and (v_pattern is null
           or o.name ilike v_pattern
           or o.topic ilike v_pattern
           or exists (
             select 1 from visible as v
             where v.room_id = o.id and v.dim in ('university', 'company')
               and (v.label ilike v_pattern
                    or (v_search_key is not null and v.key like '%' || v_search_key || '%'))
           ))
      and (v_country is null or exists (
             select 1 from visible as v where v.room_id = o.id and v.dim = 'country' and v.key = v_country))
      and (v_university is null or exists (
             select 1 from visible as v where v.room_id = o.id and v.dim = 'university' and v.key = v_university))
      and (v_company is null or exists (
             select 1 from visible as v where v.room_id = o.id and v.dim = 'company' and v.key = v_company))
      and (v_role is null or exists (
             select 1 from visible as v where v.room_id = o.id and v.dim = 'role' and v.key = v_role))
      and (v_level is null or exists (
             select 1 from visible as v where v.room_id = o.id and v.dim = 'education_level' and v.key = v_level))
      and (v_stage is null or exists (
             select 1 from visible as v where v.room_id = o.id and v.dim = 'education_stage' and v.key = v_stage))
  ),
  page as (
    select * from matched
    order by member_count desc, created_at desc
    limit 50
  ),
  room_distributions as (
    select dist.room_id, jsonb_object_agg(dist.dim, dist.items) as distributions
    from (
      select v.room_id, v.dim,
        jsonb_agg(jsonb_build_object('key', v.key, 'label', v.label, 'count', v.n)
                  order by v.n desc, v.label) as items
      from visible as v
      where v.room_id in (select id from page)
      group by v.room_id, v.dim
    ) as dist
    group by dist.room_id
  ),
  -- Filtre seçenekleri: tüm açık lobilerde GÖSTERİLEN değerler (filtrelerden bağımsız).
  facet_values as (
    select v.dim, v.key, mode() within group (order by v.label) as label, count(distinct v.room_id)::integer as rooms
    from visible as v
    group by v.dim, v.key
    union all
    select 'language', coalesce(o.language, 'unspecified'), coalesce(o.language, 'unspecified'), count(*)::integer
    from open_rooms as o
    group by coalesce(o.language, 'unspecified')
    union all
    select 'topic', lower(o.topic), mode() within group (order by o.topic), count(*)::integer
    from open_rooms as o
    group by lower(o.topic)
  ),
  facets as (
    select ranked.dim,
      jsonb_agg(jsonb_build_object('key', ranked.key, 'label', ranked.label, 'rooms', ranked.rooms)
                order by ranked.rooms desc, ranked.label) as items
    from (
      select fv.*, row_number() over (partition by fv.dim order by fv.rooms desc, fv.label) as rank_no
      from facet_values as fv
    ) as ranked
    where ranked.rank_no <= 100
    group by ranked.dim
  )
  select jsonb_build_object(
    'total', (select count(*)::integer from matched),
    'rooms', coalesce((
      select jsonb_agg(jsonb_build_object(
          'id', pg.id,
          'name', pg.name,
          'topic', pg.topic,
          'description', pg.description,
          'capacity', pg.capacity,
          'member_count', pg.member_count,
          'language', pg.language,
          'owner_display_name', pr.display_name,
          'created_at', pg.created_at,
          'distributions', coalesce(rd.distributions, '{}'::jsonb)
        ) order by pg.member_count desc, pg.created_at desc)
      from page as pg
      join public.profiles as pr on pr.id = pg.created_by
      left join room_distributions as rd on rd.room_id = pg.id
    ), '[]'::jsonb),
    'facets', coalesce((select jsonb_object_agg(f.dim, f.items) from facets as f), '{}'::jsonb)
  )
  into v_result;

  return v_result;
end;
$$;

revoke all on function public.create_room(text, text, text, integer, text, text) from public, anon;
revoke all on function public.search_public_rooms(text, jsonb) from public, anon;
grant execute on function public.create_room(text, text, text, integer, text, text) to authenticated;
grant execute on function public.search_public_rooms(text, jsonb) to authenticated;

notify pgrst, 'reload schema';
