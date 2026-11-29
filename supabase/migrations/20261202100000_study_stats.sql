-- StudyCircle: gerçek çalışma istatistikleri, günlük seri ve profil istatistik paylaşımı
--
-- Ön koşul: 20261201110000_room_owner_profile.sql dahil önceki tüm migration'lar uygulanmış olmalı.
-- Önceden uygulanmış migration'lar değiştirilmedi. Yeni tablo YOK: istatistikler ve seri mevcut
-- public.study_intervals (çalışma/mola aralıkları) ve public.goals kayıtlarından her istekte hesaplanır.
--
-- Kurallar
-- * Yalnızca kind = 'focus' aralıkları sayılır; molalar hiçbir istatistiğe girmez.
-- * Her aralık bir kez sayılır (oturum toplamları kullanılmaz); aktif oturumun açık aralığı
--   bağlantı sinyali tazeyse (150 sn) şimdiye kadar, değilse son sinyal anına kadar sayılır —
--   sunucunun kopma kuralıyla (oturum son sinyal anında kapanır) aynı sonuç, çift sayım yok.
-- * Gün sınırları kullanıcının yerel saat dilimine göredir (istemci IANA adını gönderir, ör.
--   'Europe/Istanbul'; geçersizse UTC). Gece yarısını aşan aralık iki güne bölünür.
-- * Çalışılan gün: o gün en az 60 sn odak. Seri günü: o gün en az 10 dk (600 sn) odak.
-- * Mevcut seri: bugün 10 dk dolduysa bugünden, dolmadıysa dünden geriye ardışık seri günleri
--   (bugün hâlâ çalışılabildiği için dünkü seri hemen sıfırlanmaz). Bir tam gün atlanırsa seri biter.
--   Bir gün seriye en fazla bir kez katkı yapar. En uzun seri tüm geçmişten hesaplanır.
-- * Günlük ortalama: toplam süre / çalışılan gün sayısı.
-- * Başkalarına gösterilen istatistikler (toplam, çalışılan gün, mevcut ve en uzun seri, tamamlanan
--   hedef) yeni stats_visibility ayarına bağlıdır; VARSAYILAN 'only_me'. Görünmüyorsa veya iki
--   yönlü engel varsa sunucu yanıta hiç koymaz. Başkalarına çalışma geçmişi, oturum veya gün
--   ayrıntısı hiçbir zaman gönderilmez. Başkasının serisi, o kişinin son kullandığı saat dilimiyle
--   hesaplanır (profile_details.time_zone; yoksa UTC).

-- 1) Ayarlar ----------------------------------------------------------------------------------

alter table private.profile_details
  add column if not exists stats_visibility text not null default 'only_me',
  add column if not exists time_zone text;

alter table private.profile_details drop constraint if exists profile_details_stats_visibility;
alter table private.profile_details add constraint profile_details_stats_visibility
  check (stats_visibility = any (private.visibility_codes()));

-- Geçerli IANA saat dilimi veya 'UTC'.
create or replace function private.valid_time_zone(p_tz text)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when p_tz is not null and char_length(p_tz) <= 64
      and exists (select 1 from pg_catalog.pg_timezone_names where name = p_tz) then p_tz
    else 'UTC'
  end;
$$;

revoke all on function private.valid_time_zone(text) from public, anon, authenticated;

-- 2) Günlük odak süreleri -------------------------------------------------------------------------

-- Kullanıcının [p_from, p_to] yerel günlerindeki odak saniyeleri (yalnızca > 0 olan günler).
--
-- DST güvenliği: yerel saat yalnızca hangi günlere değildiğini bulmak ve gün sınırlarını üretmek
-- için kullanılır. Her yerel gün [D 00:00, D+1 00:00) kullanıcının saat diliminde timestamptz'ye
-- çevrilir (yaz/kış saati geçiş günü 23 veya 25 saat olabilir); süre her zaman timestamptz farkı
-- (gerçek geçen süre) ile hesaplanır. Böylece geçiş anını kapsayan bir çalışma 1 saat fazla/eksik
-- sayılmaz ve gece yarısını aşan çalışma doğru günlere bölünür. Ardışık gün sınırları aynı dönüşümle
-- üretildiği için parçalar boşluksuz ve çakışmasızdır (toplam = gerçek süre).
create or replace function private.daily_focus(p_uid uuid, p_tz text, p_from date, p_to date)
returns table (day date, focus_seconds integer)
language sql
stable
set search_path = ''
as $$
  with spans as (
    select
      i.started_at as span_start,
      case
        when i.ended_at is not null then i.ended_at
        when h.last_seen_at > now() - interval '150 seconds' then now()
        else greatest(i.started_at, coalesce(h.last_seen_at, i.started_at))
      end as span_end
    from public.study_intervals as i
    left join private.heartbeats as h on h.user_id = i.user_id
    where i.user_id = p_uid
      and i.kind = 'focus'
      and coalesce(i.ended_at, now()) > (p_from::timestamp at time zone p_tz)
      and i.started_at < ((p_to + 1)::timestamp at time zone p_tz)
  ),
  local_days as (
    -- Aralığın değdiği yerel günler (timestamp sürümü; oturum saat diliminden etkilenmez).
    select sp.span_start, sp.span_end, g::date as day
    from spans as sp
    cross join lateral generate_series(
      (sp.span_start at time zone p_tz)::date::timestamp,
      (sp.span_end at time zone p_tz)::date::timestamp,
      interval '1 day') as g
    where sp.span_end > sp.span_start
  ),
  pieces as (
    select ld.day,
      extract(epoch from (
        least(ld.span_end, (ld.day + 1)::timestamp at time zone p_tz)
        - greatest(ld.span_start, ld.day::timestamp at time zone p_tz)
      )) as seconds
    from local_days as ld
  )
  select pc.day, floor(sum(pc.seconds))::integer
  from pieces as pc
  where pc.day between p_from and p_to and pc.seconds > 0
  group by pc.day;
$$;

revoke all on function private.daily_focus(uuid, text, date, date) from public, anon, authenticated;

-- Özet: toplam, çalışılan gün, seri ve tamamlanan hedefler (kendi profilin ve paylaşılan profil için).
create or replace function private.study_summary(p_uid uuid, p_tz text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with params as (
    select (now() at time zone p_tz)::date as today
  ),
  days as (
    select df.day, df.focus_seconds from params, private.daily_focus(p_uid, p_tz, date '2000-01-01', params.today) as df
  ),
  streak_days as (
    select d.day, d.day - (row_number() over (order by d.day))::integer as island
    from days as d
    where d.focus_seconds >= 600
  ),
  islands as (
    select min(sd.day) as first_day, max(sd.day) as last_day, count(*)::integer as length
    from streak_days as sd
    group by sd.island
  )
  select jsonb_build_object(
    'total_seconds', coalesce((select sum(d.focus_seconds) from days as d), 0),
    'study_days', (select count(*) from days as d where d.focus_seconds >= 60),
    'current_streak', coalesce((
      select i.length from islands as i, params as p
      where i.last_day >= p.today - 1
      order by i.last_day desc
      limit 1
    ), 0),
    'longest_streak', coalesce((select max(i.length) from islands as i), 0),
    'completed_goals', (select count(*) from public.goals as g where g.user_id = p_uid and g.is_completed)
  );
$$;

revoke all on function private.study_summary(uuid, text) from public, anon, authenticated;

-- 3) RPC'ler ------------------------------------------------------------------------------------

-- Kendi istatistiklerin (Ana sayfa, Gelişim, Takvim, Profilim). Tek istek; saat dilimi kaydedilir
-- (başkalarına gösterilen seri için).
create or replace function public.get_my_study_stats(p_time_zone text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_tz text := private.valid_time_zone(p_time_zone);
  v_today date := (now() at time zone v_tz)::date;
  v_week_start date := v_today - (extract(isodow from v_today)::integer - 1);
  v_month_start date := date_trunc('month', v_today)::date;
  v_summary jsonb;
  v_result jsonb;
begin
  -- Saat dilimi yalnızca değiştiyse yazılır.
  insert into private.profile_details as d (user_id, time_zone)
  values (v_uid, v_tz)
  on conflict (user_id) do update set time_zone = excluded.time_zone
  where d.time_zone is distinct from excluded.time_zone;

  v_summary := private.study_summary(v_uid, v_tz);

  with days as (
    select df.day, df.focus_seconds from private.daily_focus(v_uid, v_tz, v_today - 59, v_today) as df
  ),
  last_days as (
    select g::date as day, coalesce(d.focus_seconds, 0) as seconds
    -- timestamp (saat dilimsiz) sürümü: gün dönüşümü oturum saat diliminden etkilenmez.
    from generate_series((v_today - 29)::timestamp, v_today::timestamp, interval '1 day') as g
    left join days as d on d.day = g::date
  ),
  goal_days as (
    select g::date as day,
      count(gl.id)::integer as total,
      count(gl.id) filter (where gl.is_completed)::integer as completed
    from generate_series((v_today - 29)::timestamp, v_today::timestamp, interval '1 day') as g
    left join public.goals as gl on gl.user_id = v_uid and gl.goal_date = g::date
    group by g::date
  ),
  recent as (
    select s.id, s.started_at, s.ended_at, s.status, s.focus_seconds, s.break_seconds, r.name as room_name
    from public.study_sessions as s
    left join public.rooms as r on r.id = s.room_id
    where s.user_id = v_uid
    order by s.started_at desc
    limit 10
  )
  select v_summary || jsonb_build_object(
    'time_zone', v_tz,
    'today', v_today,
    'streak_threshold_seconds', 600,
    'today_seconds', coalesce((select d.focus_seconds from days as d where d.day = v_today), 0),
    'week_seconds', coalesce((select sum(d.focus_seconds) from days as d where d.day >= v_week_start), 0),
    'month_seconds', coalesce((
      select sum(df.focus_seconds) from private.daily_focus(v_uid, v_tz, v_month_start, v_today) as df), 0),
    'week_start', v_week_start,
    'days', (select jsonb_agg(jsonb_build_object('date', ld.day, 'seconds', ld.seconds) order by ld.day) from last_days as ld),
    'goal_days', (select jsonb_agg(jsonb_build_object('date', gd.day, 'total', gd.total, 'completed', gd.completed)
                    order by gd.day) from goal_days as gd),
    'total_goals', (select count(*) from public.goals as gl where gl.user_id = v_uid),
    'recent_sessions', coalesce((select jsonb_agg(jsonb_build_object(
        'id', rc.id, 'started_at', rc.started_at, 'ended_at', rc.ended_at, 'status', rc.status,
        'focus_seconds', rc.focus_seconds, 'break_seconds', rc.break_seconds, 'room_name', rc.room_name)
        order by rc.started_at desc) from recent as rc), '[]'::jsonb),
    'stats_visibility', coalesce((select pd.stats_visibility from private.profile_details as pd where pd.user_id = v_uid), 'only_me')
  )
  into v_result;

  return v_result;
end;
$$;

-- Takvim: [p_from, p_to] aralığındaki günlük odak süreleri (en fazla 62 gün).
create or replace function public.get_my_study_days(p_from date, p_to date, p_time_zone text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_tz text := private.valid_time_zone(p_time_zone);
begin
  if p_from is null or p_to is null or p_to < p_from or p_to - p_from > 62 then
    raise exception using errcode = 'P0001', message = 'invalid_input';
  end if;

  return coalesce((
    select jsonb_agg(jsonb_build_object('date', df.day, 'seconds', df.focus_seconds) order by df.day)
    from private.daily_focus(v_uid, v_tz, p_from, p_to) as df
  ), '[]'::jsonb);
end;
$$;

-- Profil istatistiklerinin kimlere görüneceği (only_me | friends | everyone).
create or replace function public.set_my_stats_visibility(p_visibility text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
begin
  if p_visibility is null or not (p_visibility = any (private.visibility_codes())) then
    raise exception using errcode = 'P0001', message = 'visibility_invalid';
  end if;

  insert into private.profile_details as d (user_id, stats_visibility)
  values (v_uid, p_visibility)
  on conflict (user_id) do update set stats_visibility = excluded.stats_visibility, updated_at = now();

  return p_visibility;
end;
$$;

-- İzleyiciye göre profil istatistikleri; görünmüyorsa null.
create or replace function private.profile_stats_json(p_viewer uuid, p_user_id uuid)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_relation text := private.friend_relation(p_viewer, p_user_id);
  v_visibility text;
  v_tz text;
begin
  select pd.stats_visibility, pd.time_zone into v_visibility, v_tz
  from private.profile_details as pd where pd.user_id = p_user_id;

  if v_relation <> 'self' then
    if private.is_blocked_between(p_viewer, p_user_id)
      or not private.detail_visible(coalesce(v_visibility, 'only_me'), v_relation) then
      return null;
    end if;
  end if;

  return private.study_summary(p_user_id, private.valid_time_zone(v_tz));
end;
$$;

revoke all on function private.profile_stats_json(uuid, uuid) from public, anon, authenticated;

-- 20261130100000_profile_details.sql'deki get_user_profile ile AYNI; yanıta izleyiciye göre
-- süzülmüş 'stats' eklendi (görünmüyorsa null).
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
    'details', private.profile_details_json(v_uid, p_user_id),
    'stats', private.profile_stats_json(v_uid, p_user_id)
  );
end;
$$;

-- 4) İzinler -----------------------------------------------------------------------------------

revoke all on function public.get_my_study_stats(text) from public, anon;
revoke all on function public.get_my_study_days(date, date, text) from public, anon;
revoke all on function public.set_my_stats_visibility(text) from public, anon;
revoke all on function public.get_user_profile(uuid) from public, anon;
grant execute on function public.get_my_study_stats(text) to authenticated;
grant execute on function public.get_my_study_days(date, date, text) to authenticated;
grant execute on function public.set_my_stats_visibility(text) to authenticated;
grant execute on function public.get_user_profile(uuid) to authenticated;

notify pgrst, 'reload schema';
