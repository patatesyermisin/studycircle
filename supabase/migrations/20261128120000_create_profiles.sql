-- StudyCircle: kullanıcı profilleri
--
-- profiles tablosu auth.users ile birebir ilişkilidir (id = auth.users.id).
-- Herkese açık profil verisi yalnızca kullanıcı adı ve görünen addır; e-posta bu tabloda tutulmaz.
-- Profil kaydı yeni hesap oluşturulduğunda trigger ile otomatik açılır.
-- Mevcut hesaplar için profiller dosyanın sonunda oluşturulur.

-- 1) Tablo -------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  display_name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Küçük harf, rakam ve alt çizgi; 3–30 karakter. Küçük harf zorunlu olduğu için
  -- benzersizlik büyük/küçük harf duyarsız şekilde sağlanmış olur.
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,30}$'),
  constraint profiles_display_name_length check (char_length(btrim(display_name)) between 1 and 40)
);

create unique index if not exists profiles_username_key on public.profiles (username);

comment on table public.profiles is 'Herkese açık kullanıcı profilleri. E-posta içermez.';

-- 2) updated_at alanını otomatik güncelle ------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 3) Kullanıcı adı üretimi ----------------------------------------------------

-- Görünen addan kullanıcı adı tabanı üretir: "Ayşe Nur" → "ayse_nur".
create or replace function public.username_base(source text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  base text;
begin
  base := translate(coalesce(source, ''), 'ÇĞİIÖŞÜÂÎÛçğıöşüâîû', 'CGIIOSUAIUcgiosuaiu');
  base := lower(base);
  base := regexp_replace(base, '[^a-z0-9]+', '_', 'g');
  base := btrim(base, '_');
  base := btrim(left(base, 20), '_');

  if char_length(base) < 3 then
    base := 'ogrenci';
  end if;

  return base;
end;
$$;

-- Bir kullanıcı için profil oluşturur. Kullanıcı adı çakışırsa rastgele ek ile tekrar dener.
-- Eşzamanlı kayıtlarda bile benzersiz indeks sayesinde aynı ad iki kez verilemez.
create or replace function public.create_profile_for_user(p_user_id uuid, p_display_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text;
  v_base text;
  v_username text;
  v_attempt integer := 0;
begin
  if exists (select 1 from public.profiles where id = p_user_id) then
    return;
  end if;

  -- E-posta görünen ada veya kullanıcı adına dönüştürülmez.
  v_display_name := left(btrim(coalesce(p_display_name, '')), 40);
  if v_display_name = '' then
    v_display_name := 'Öğrenci';
  end if;

  v_base := public.username_base(v_display_name);

  loop
    if v_attempt = 0 then
      v_username := v_base;
    elsif v_attempt <= 10 then
      v_username := v_base || '_' || lpad(floor(random() * 10000)::integer::text, 4, '0');
    else
      v_username := v_base || '_' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
    end if;

    begin
      insert into public.profiles (id, username, display_name)
      values (p_user_id, v_username, v_display_name);
      return;
    exception
      when unique_violation then
        -- Profil başka bir işlemde oluşturulduysa iş bitmiştir.
        if exists (select 1 from public.profiles where id = p_user_id) then
          return;
        end if;
        v_attempt := v_attempt + 1;
        if v_attempt > 20 then
          raise exception 'Benzersiz kullanıcı adı üretilemedi';
        end if;
    end;
  end loop;
end;
$$;

-- 4) Yeni hesapta otomatik profil -------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.create_profile_for_user(new.id, new.raw_user_meta_data ->> 'display_name');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Bu fonksiyonlar yalnızca veritabanı içinde kullanılır; API üzerinden çağrılamaz.
revoke all on function public.username_base(text) from public, anon, authenticated;
revoke all on function public.create_profile_for_user(uuid, text) from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;

-- 5) Row Level Security --------------------------------------------------------

alter table public.profiles enable row level security;

drop policy if exists "Giriş yapmış kullanıcılar profilleri görebilir" on public.profiles;
create policy "Giriş yapmış kullanıcılar profilleri görebilir"
  on public.profiles
  for select
  to authenticated
  using (true);

drop policy if exists "Kullanıcı yalnızca kendi profilini güncelleyebilir" on public.profiles;
create policy "Kullanıcı yalnızca kendi profilini güncelleyebilir"
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- INSERT ve DELETE politikası yoktur: profil trigger ile oluşur, hesap silinince cascade ile silinir.

-- 6) Açık erişim izinleri (otomatik API izinleri kapalı) ---------------------

revoke all on table public.profiles from anon, authenticated;
grant usage on schema public to authenticated;
-- Profil tablosunda e-posta yoktur; görünen kolonların tamamı aramaya uygundur.
grant select on table public.profiles to authenticated;
-- Yalnızca ad alanları güncellenebilir; id ve tarihler değiştirilemez.
grant update (username, display_name) on table public.profiles to authenticated;

-- 7) Mevcut hesaplar için profil oluştur ------------------------------------

select public.create_profile_for_user(u.id, u.raw_user_meta_data ->> 'display_name')
from auth.users as u
where not exists (select 1 from public.profiles as p where p.id = u.id);

notify pgrst, 'reload schema';
