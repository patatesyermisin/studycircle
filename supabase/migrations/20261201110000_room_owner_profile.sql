-- StudyCircle: lobi kartında kurucu profili (kurucu kimliği arama yanıtına eklendi)
--
-- Ön koşul: 20261201100000_catalogs_and_topic_tags.sql uygulanmış olmalı (bu dosya ONDAN SONRA).
-- search_public_rooms, 20261201100000_catalogs_and_topic_tags.sql'deki sürümle BİREBİR AYNIDIR;
-- tek fark: her lobiye 'owner_id' (kurucunun kullanıcı kimliği) eklendi. İstemci kurucunun avatarını
-- mevcut profil önbelleğinden (toplu sorgu) alır ve ortak profil penceresini açar; profil bilgileri
-- ve gizliliği get_user_profile kurallarıyla aynı kalır. Kurucu kimliği zaten herkese açık lobilerde
-- public.rooms.created_by olarak okunabilirdi (mevcut RLS); yeni bilgi açılmaz. Özel lobiler yine dahil
-- edilmez. Gizlilik, küçük grup ve filtre kuralları değişmedi.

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
  v_search_norm text;
  v_search_tags text[] := '{}';
  v_search_universities text[] := '{}';
  v_language text;
  v_country text;
  v_university text;
  v_university_raw text;
  v_company text;
  v_role text;
  v_level text;
  v_stage text;
  v_topic text;
  v_topic_tag text;
  v_min_free integer;
  v_result jsonb;
begin
  if jsonb_typeof(v_filters) <> 'object' then
    raise exception using errcode = 'P0001', message = 'invalid_input';
  end if;

  v_language := nullif(lower(btrim(left(coalesce(v_filters ->> 'language', ''), 20))), '');
  v_country := nullif(upper(btrim(left(coalesce(v_filters ->> 'country', ''), 2))), '');
  v_university_raw := nullif(btrim(left(coalesce(v_filters ->> 'university', ''), 80)), '');
  if v_university_raw like 'cat:%' then
    v_university := v_university_raw;
  elsif v_university_raw is not null then
    v_university := coalesce('cat:' || private.match_university(v_university_raw),
                             private.normalize_institution(v_university_raw));
  end if;
  v_company := private.normalize_institution(left(v_filters ->> 'company', 80));
  v_role := nullif(btrim(left(coalesce(v_filters ->> 'role', ''), 30)), '');
  v_level := nullif(btrim(left(coalesce(v_filters ->> 'education_level', ''), 30)), '');
  v_stage := nullif(btrim(left(coalesce(v_filters ->> 'education_stage', ''), 60)), '');
  v_topic := nullif(btrim(left(coalesce(v_filters ->> 'topic', ''), 60)), '');
  v_topic_tag := nullif(btrim(left(coalesce(v_filters ->> 'topic_tag', ''), 60)), '');
  if coalesce(v_filters ->> 'min_free', '') ~ '^[0-9]{1,2}$' then
    v_min_free := least(greatest((v_filters ->> 'min_free')::integer, 1), 20);
  end if;

  if v_search is not null then
    v_pattern := '%' || replace(replace(replace(v_search, '\', '\\'), '%', '\%'), '_', '\_') || '%';
    v_search_key := private.normalize_institution(v_search);
    v_search_norm := private.normalize_search(v_search);
    -- Alternatif adlarla eşleşen konu etiketleri ve katalog üniversiteleri (kataloglar küçüktür).
    select coalesce(array_agg(t.id), '{}') into v_search_tags
    from private.topic_tags as t
    where private.terms_match(t.match_keys, v_search_norm);
    select coalesce(array_agg('cat:' || c.id), '{}') into v_search_universities
    from private.university_catalog as c
    where private.terms_match(c.match_keys, v_search_key);
  end if;
  if v_topic is not null then
    v_topic := '%' || replace(replace(replace(v_topic, '\', '\\'), '%', '\%'), '_', '\_') || '%';
  end if;

  -- Kopmuş kullanıcı temizliği burada YAPILMAZ: pg_cron dakikada bir yapar
  -- (private.cleanup_stale_all). Arama salt okunurdur; üye sayıları en fazla ~1 dk gecikmeli olabilir.

  with open_rooms as (
    select r.id, r.name, r.topic, r.topic_tags, r.description, r.capacity, r.language, r.created_at,
      r.created_by,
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
      and (v_topic_tag is null or v_topic_tag = any (o.topic_tags))
      and (v_min_free is null or o.capacity - o.member_count >= v_min_free)
      and (v_pattern is null
           or o.name ilike v_pattern
           or o.topic ilike v_pattern
           or o.topic_tags && v_search_tags
           or exists (
             select 1 from visible as v
             where v.room_id = o.id and v.dim in ('university', 'company')
               and (v.label ilike v_pattern
                    or (v_search_key is not null and v.key like '%' || v_search_key || '%')
                    or v.key = any (v_search_universities))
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
    union all
    select 'topic_tag', tg.tag, tg.tag, count(distinct o.id)::integer
    from open_rooms as o cross join lateral unnest(o.topic_tags) as tg(tag)
    group by tg.tag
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
          'topic_tags', to_jsonb(pg.topic_tags),
          'description', pg.description,
          'capacity', pg.capacity,
          'member_count', pg.member_count,
          'language', pg.language,
          'owner_id', pg.created_by,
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

revoke all on function public.search_public_rooms(text, jsonb) from public, anon;
grant execute on function public.search_public_rooms(text, jsonb) to authenticated;

notify pgrst, 'reload schema';
