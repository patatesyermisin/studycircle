-- StudyCircle: kalıcı hedefler
--
-- Her hedef tek bir kullanıcıya aittir. Kullanıcılar yalnızca kendi hedeflerini
-- okuyabilir, oluşturabilir, değiştirebilir ve silebilir (RLS).
-- goal_date, hedefin ait olduğu gündür; uygulama kullanıcının yerel tarihini gönderir.

-- 1) Tablo -------------------------------------------------------------------

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  is_completed boolean not null default false,
  goal_date date not null default current_date,
  created_at timestamptz not null default now(),
  constraint goals_title_length check (char_length(btrim(title)) between 1 and 200)
);

create index if not exists goals_user_date_idx on public.goals (user_id, goal_date, created_at);

comment on table public.goals is 'Kullanıcıların kişisel hedefleri. Yalnızca sahibi erişebilir.';

-- 2) Row Level Security --------------------------------------------------------

alter table public.goals enable row level security;

drop policy if exists "Kullanıcı kendi hedeflerini görebilir" on public.goals;
create policy "Kullanıcı kendi hedeflerini görebilir"
  on public.goals
  for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Kullanıcı yalnızca kendine hedef ekleyebilir" on public.goals;
create policy "Kullanıcı yalnızca kendine hedef ekleyebilir"
  on public.goals
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Kullanıcı kendi hedeflerini güncelleyebilir" on public.goals;
create policy "Kullanıcı kendi hedeflerini güncelleyebilir"
  on public.goals
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Kullanıcı kendi hedeflerini silebilir" on public.goals;
create policy "Kullanıcı kendi hedeflerini silebilir"
  on public.goals
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- 3) Açık erişim izinleri (otomatik API izinleri kapalı) ---------------------

revoke all on table public.goals from anon, authenticated;
grant usage on schema public to authenticated;
grant select, delete on table public.goals to authenticated;
-- id ve created_at sunucuda üretilir; istemci yalnızca bu kolonları yazabilir.
grant insert (user_id, title, is_completed, goal_date) on table public.goals to authenticated;
-- Hedefin sahibi (user_id) değiştirilemez.
grant update (title, is_completed, goal_date) on table public.goals to authenticated;

notify pgrst, 'reload schema';
