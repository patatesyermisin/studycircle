-- StudyCircle: çalışma lobileri için Realtime bildirimleri ve kanal yetkilendirmesi
--
-- Ön koşul: 20261128130000_create_study_rooms.sql uygulanmış olmalı.
--
-- Yaklaşım
-- * Lobi başına bir özel (private) kanal: "room:<lobi-id>".
-- * Veritabanı, room_members ve study_sessions satırları değiştiğinde bu kanala
--   "room_changed" adlı bir broadcast mesajı gönderir (realtime.send).
--   Mesajda yalnızca lobi kimliği bulunur; kullanıcı adı, e-posta, süre veya token yoktur.
-- * Mesajı alan istemci güncel durumu get_room_state RPC'siyle yeniden okur.
--   get_room_state her çağrıda aktif üyeliği yeniden doğrular; Realtime yalnızca
--   "yenile" sinyalidir, veri kaynağı değildir.
-- * Presence ve postgres_changes kullanılmaz. Çevrim içi bilgisi istemcinin
--   değiştirebileceği presence verisinden değil, sunucudaki bağlantı sinyalinden
--   (private.heartbeats) hesaplanır. Çalışma süreleri yalnızca veritabanından gelir.
--
-- Yetki önbelleği hakkında
-- * Supabase Realtime özel kanal yetkisini kanala katılırken kontrol eder ve bağlantı
--   süresince önbellekte tutar. Lobiden ayrılan bir kullanıcının istemcisi kanalı
--   kapatmazsa bir süre daha "room_changed" sinyallerini alabilir.
-- * Bu sinyaller yalnızca lobi kimliği içerdiği için sızan bilgi "lobide bir değişiklik
--   oldu" bilgisinden ibarettir. Lobi verilerini okumak için gereken get_room_state ve
--   get_room_invite_code çağrıları aktif üyelik olmadan reddedilir.
-- * Uygulama lobiden ayrılınca kanalı hemen kapatır.

-- 1) Veritabanından broadcast --------------------------------------------------

create or replace function private.notify_room_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  -- Trigger yalnızca INSERT ve UPDATE için tanımlıdır; NEW her zaman doludur.
  v_room_id uuid := new.room_id;
begin
  begin
    perform realtime.send(
      jsonb_build_object('room_id', v_room_id),
      'room_changed',
      'room:' || v_room_id::text,
      true
    );
  exception
    when others then
      -- Bildirim gönderilemese bile asıl işlem geri alınmaz;
      -- istemciler durumu 30 sn'de bir zaten yeniden okur.
      null;
  end;
  return null;
end;
$$;

revoke all on function private.notify_room_change() from public, anon, authenticated;

drop trigger if exists room_members_notify_room_change on public.room_members;
create trigger room_members_notify_room_change
  after insert or update on public.room_members
  for each row execute function private.notify_room_change();

drop trigger if exists study_sessions_notify_room_change on public.study_sessions;
create trigger study_sessions_notify_room_change
  after insert or update on public.study_sessions
  for each row execute function private.notify_room_change();

-- 2) Özel kanal yetkilendirmesi (realtime.messages) ---------------------------
-- Yalnızca lobinin aktif üyeleri "room:<id>" kanalındaki broadcast mesajlarını alabilir.
-- İstemcilere mesaj gönderme (INSERT) izni verilmez: kanala yalnızca veritabanı yazar.

drop policy if exists "Lobi üyeleri lobi kanalını dinleyebilir" on realtime.messages;
create policy "Lobi üyeleri lobi kanalını dinleyebilir"
  on realtime.messages
  for select
  to authenticated
  using (
    realtime.messages.extension = 'broadcast'
    and private.can_access_room_topic((select realtime.topic()))
  );

drop policy if exists "Lobi üyeleri lobi kanalına yazabilir" on realtime.messages;
