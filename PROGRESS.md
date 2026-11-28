# StudyCircle — İlerleme

Son güncelleme: 2026-11-28

## Mevcut Durum

Ana sayfa (dashboard) ve temel navigasyon kodlandı. Tasarım kaynağı `DESIGN.md` ve onaylı referans `docs/design/dashboard-reference.png`. Tüm veriler örnek (demo) veridir. Ana sayfa dışındaki menü bölümleri henüz geliştirilmedi, "önizleme" ekranı gösteriyor.

Supabase bağlantı altyapısı hazırlandı ve gerçek projeye bağlantı test edildi (Auth servisine erişim başarılı).

Supabase Auth ile gerçek hesap sistemi kodlandı: kayıt, giriş, çıkış, oturum koruma. Oturum yoksa yalnızca giriş/kayıt ekranı açılıyor. Kullanıcı farklı hesaplarla kayıt, giriş, çıkış ve F5 sonrası oturum korunmasını manuel olarak test etti; başarılı.

Kullanıcı profilleri (`profiles`) ve kalıcı hedefler (`goals`) tamamlandı. SQL migration'lar kullanıcı tarafından Supabase SQL Editor'da başarıyla uygulandı. Bugünkü Odak kartı Supabase'e bağlı; kullanıcı kalıcı hedef sisteminin manuel testlerinin tamamının başarılı olduğunu bildirdi.

**Gerçek zamanlı çalışma lobileri tamamlandı** (lobi oluşturma/listeleme, katılma/ayrılma, davet kodu, canlı katılımcılar, kişisel çalışma/mola sayacı, kalıcı çalışma geçmişi). Üç SQL migration kullanıcı tarafından Supabase'de uygulandı (`pg_cron` etkin, Realtime "Allow public access" kapalı). İki hesaplı manuel testler başarılı. Doğrudan API güvenlik testleri ve eşzamanlı kapasite testleri **henüz yapılmadı**.

**Canlı lobi sohbeti tamamlandı** (gerçek zamanlı, kalıcı, düz metin; açılıp kapanan panel; son 50 mesaj + yalnızca yeni mesajları çekme; spam engeli; günlük temizlik). SQL migration kullanıcı tarafından Supabase'de uygulandı; iki hesaplı 10 manuel test başarılı. Otomatik temizliğin gerçekten çalışması, doğrudan API güvenliği, eşzamanlı gönderim ve bağlantı kesintisinde eksik mesaj alma **henüz test edilmedi**.

**Sıradaki geliştirme (kullanıcı kararı, 2026-11-28):** arkadaşlık ve profil özelleştirme sistemi. Henüz başlanmadı.

**İleride değerlendirilecek (karar verilmedi):** sohbette resim ve PDF paylaşımı.

**Ürün kararı değişikliği (2026-11-28):** Türkiye Çalışma Ormanı haritası iptal edildi. Arkadaşlık aşamasında profil görüntüleme, profil özelleştirme, avatar, biyografi ve isteğe bağlı ülke seçimi geliştirilecek (henüz kodlanmadı).

Kapsam dışı (sonraki aşamalar): arkadaşlık ve profil özelleştirme (sohbetten sonra), ustalık, rozet, Vercel.

Son başarılı commit: `f5b7627` (Implement realtime study rooms and persistent study sessions).

## Tamamlanan İşler

| Tarih | İş | Commit |
| --- | --- | --- |
| 2026-11-28 | GitHub deposu oluşturuldu | `b36e59b` |
| 2026-11-28 | React + Vite projesi kuruldu; `src/` altında `components`, `features`, `hooks`, `lib`, `pages`, `styles` klasörleri oluşturuldu (boş) | `aee4aae` |
| 2026-11-28 | Vite şablon içeriği, görselleri ve favicon kaldırıldı | `afd6c09` |
| 2026-11-28 | `App.jsx`, `App.css`, `index.css` sadeleştirildi; geçici karşılama ekranı eklendi | `afd6c09` |
| 2026-11-28 | `index.html`: başlık `StudyCircle`, dil `tr` | `afd6c09` |
| 2026-11-28 | Responsive CSS temeli kuruldu (sabit genişlik kaldırıldı) | `afd6c09` |
| 2026-11-28 | `README.md` StudyCircle için yeniden yazıldı | `afd6c09` |
| 2026-11-28 | `CLAUDE.md`, `PROJECT_CONTEXT.md`, `PROGRESS.md` proje dokümantasyonu oluşturuldu | `66de892` |
| 2026-11-28 | Ana sayfa ve temel navigasyon (ayrıntılar aşağıda) | `9006d51` |
| 2026-11-28 | `CLAUDE.md` klasör şeması ve kodlama kuralları, `PROJECT_CONTEXT.md` özellik durumları (demo / çalışan ayrımı) güncellendi | `9006d51` |
| 2026-11-28 | Supabase bağlantı altyapısı (ayrıntılar aşağıda) | `ce75b8b` |
| 2026-11-28 | Supabase Auth hesap sistemi: kayıt, giriş, çıkış, oturum koruma (ayrıntılar aşağıda) | `ce75b8b` |
| 2026-11-28 | Profiller ve kalıcı hedefler: SQL migration'lar + Bugünkü Odak'ın Supabase'e bağlanması (ayrıntılar aşağıda) | `b8da48f` |
| 2026-11-28 | Bugünkü Odak kartı tasarım düzeltmesi: sabit yükseklik, kaydırılabilir liste (DESIGN.md §15.1) | `b8da48f` |
| 2026-11-28 | profiles/goals SQL migration'ları kullanıcı tarafından Supabase'de uygulandı | — |
| 2026-11-28 | Gerçek zamanlı çalışma lobileri: SQL migration'lar + lobi arayüzü + kişisel sayaç (ayrıntılar aşağıda) | `f5b7627` |
| 2026-11-28 | Lobi SQL'i inceleme düzeltmeleri (eşzamanlılık, temizlik, RLS, Realtime, çıkış; ayrıntılar aşağıda) | `f5b7627` |
| 2026-11-28 | Lobi migration'ları kullanıcı tarafından Supabase'de uygulandı; iki hesaplı manuel testler başarılı | — |
| 2026-11-28 | Kopuk katılımcıda "Bağlantı yok" durumunun "Hazırlanıyor" yerine öncelikli gösterilmesi | `f5b7627` |
| 2026-11-28 | Canlı lobi sohbeti: SQL migration + sohbet paneli + inceleme düzeltmeleri (ayrıntılar aşağıda) | (bu commit) |
| 2026-11-28 | Ürün kararları kaydedildi: Türkiye Çalışma Ormanı haritası iptal; arkadaşlık aşamasının kapsamı (profil, avatar, biyografi, isteğe bağlı ülke) | (bu commit) |
| 2026-11-28 | Sohbet migration'ı kullanıcı tarafından Supabase'de uygulandı; iki hesaplı 10 manuel test başarılı | — |

### Canlı lobi sohbeti

**SQL migration** (`supabase/migrations/20261128140000_create_room_chat.sql`, kullanıcı tarafından uygulandı; lobi migration'larından sonra, `pg_cron` etkinken):

| Bölüm | İçerik |
| --- | --- |
| Tablo | `public.room_messages`: `id` (bigint), `room_id`, `user_id`, `body` (1–500 karakter), `created_at`. Lobi veya profil silinirse mesajlar da silinir |
| İndeksler | `(room_id, id desc)`: son 50 mesaj, "şu numaradan sonrakiler", kapalı lobi temizliği. `(user_id, id desc)`: spam kontrolü. `(created_at)`: 30 günlük temizlik. `rooms (closed_at) where closed_at is not null`: kapalı lobilerin bulunması |
| Güvenlik | RLS açık, politika yok; `anon` ve `authenticated` için tablo izni yok. Erişim yalnızca iki RPC ile; ikisi de `auth.uid()` ve aktif üyelik (tek indeks araması) kontrol eder. Yalnızca `authenticated` çalıştırabilir |
| `send_room_message(room_id, body)` | Metni temizler (kontrol karakterleri, 3+ boş satır, baş/son boşluk), boş/500+ karakteri reddeder, üyeliği kontrol eder, spam kurallarını uygular, kaydeder. Heartbeat yazmaz; oturuma yalnızca bağlantısı kopmuş kullanıcıda (diğer lobi RPC'leri gibi `expire_user_if_stale` ile) dokunur |
| `get_room_messages(room_id, after_id)` | `after_id` boşsa son 50 mesaj; doluysa yalnızca sonrakiler (en fazla 50; daha fazlaysa en yeni 50 + `reset`) |
| Spam engeli | 10 sn'de en fazla 5 mesaj; aynı metin 60 sn içinde art arda gönderilemez. Mevcut kullanıcı kilidi (7301) altında yapılır; paralel isteklerle aşılamaz |
| Eşzamanlılık | `send_room_message` lobi RPC kalıbını izler: `lock_user` → `expire_user_if_stale` → üyelik kontrolü (leave_room ile sırayla çalışır). INSERT'ten önce lobi başına transaction kilidi (7303): aynı lobide mesaj numaraları commit sırasıyla atanır. Kilit sırası: kullanıcı (7301) → lobi sohbeti (7303) → rooms satırı (yabancı anahtar KEY SHARE) |
| Kaçırılan sinyal | Mevcut `heartbeat` yanıtına `last_message_id` eklendi (dosyada `create or replace`; lobi mantığı aynı). İstemci yalnızca bu numara elindekinden büyükse yeni mesajları çeker |
| Realtime | `room_messages` INSERT trigger'ı mevcut `room:<id>` kanalına "chat_message" gönderir: yalnızca `room_id` ve `message_id`, içerik yok. Yeni kanal veya politika yok |
| Temizlik | `private.cleanup_room_messages()`, `pg_cron` görevi `studycircle-cleanup-chat`, her gün 03:17 UTC. 30 günden eski mesajlar + 24 saatten uzun süredir kapalı lobilerin mesajları. Yalnızca `room_messages` silinir |

**Arayüz** (DESIGN.md §15.3): `src/features/rooms/RoomChat.jsx` + `RoomChat.css`, `src/hooks/useRoomChat.js`, `src/lib/chatApi.js`. Lobi ekranında "Sohbeti gizle / aç" butonu. Avatar tonu katılımcı kartıyla ortak (`src/lib/avatarTone.js`).

**İstemci verimliliği:**

- İlk açılışta tek sorgu (son 50 mesaj). Sonra yalnızca bilinen son numaradan sonraki mesajlar alınır.
- Sinyaldeki mesaj zaten alınmışsa sorgu yapılmaz. Aynı anda tek sorgu çalışır; bu sırada gelen sinyaller tek bir ek sorguda birleşir.
- Panel kapalıyken sorgu yapılmaz; açılınca kaçırılanlar tek sorguyla alınır. Lobi ekranından çıkınca sohbet sorgusu yapılmaz.
- Ayrı polling zamanlayıcısı yok. Mevcut 30 sn'lik bağlantı sinyali lobinin son mesaj numarasını getirir; sorgu yalnızca eksik mesaj varsa yapılır. Kanal yeniden bağlanınca (ilk bağlantıda değil) bir kez kontrol edilir.
- "Son alınan numara" yalnızca sunucu sorgusunun döndürdüğü en büyük numaradır. Kendi gönderdiğin mesaj listeye eklenir ama bu numarayı ilerletmez; araya giren başka mesajlar atlanmaz.
- Sorgu durumu (son numara, sürmekte olan sorgu, bekleyen kontrol) her effect çalışmasına özeldir; StrictMode veya "Tekrar dene" sonrasında eski bir istek yeni durumu bozamaz.
- Bellekte en fazla 200 mesaj tutulur.
- `useStudyRoom` değişikliği: mevcut kanala `chat_message` dinleyicisi, `subscribeChat` ve heartbeat'teki son mesaj numarasının sohbete iletilmesi eklendi; lobi/sayaç mantığı değişmedi.

**İnceleme düzeltmeleri (kullanıcının sohbet SQL incelemesi sonrası, 2026-11-28):**

| # | Sorun | Düzeltme |
| --- | --- | --- |
| 1 | Eşzamanlı gönderimde numara sırası ile commit sırası farklılaşabilir; istemci büyük numarayı görüp küçüğü kalıcı olarak atlayabilir | INSERT'ten önce lobi başına transaction kilidi (advisory lock 7303), commit'e kadar. Aynı lobide numaralar commit sırasıyla atanır. `created_at` da kilit altında `clock_timestamp()` ile yazılır |
| 2 | İstemcide kendi mesajın, alınmamış mesajların atlanmasına yol açabilir; eşzamanlı sorgu durumu | Kendi mesajın son numarayı ilerletmez; son numara yalnızca sunucu sorgusundan gelir. `reset` yanıtında sonradan eklenen kendi mesajların korunur. Sorgu durumu effect çalışmasına özel |
| 3 | Mesaj gönderme ile lobiden ayrılmanın çakışması | Ayrı sohbet kilidi (7302) kaldırıldı; `send_room_message` mevcut kullanıcı kilidini (`lock_user`) ve `expire_user_if_stale`'i kullanır, üyeliği kilit altında kontrol eder |
| 4 | Broadcast kaçırılınca eksik mesajlar | `heartbeat` yanıtında lobinin son mesaj numarası; istemci yalnızca eksik varsa sorgu yapar (yeni zamanlayıcı yok) |

### Gerçek zamanlı çalışma lobileri

**SQL migration dosyaları** (`supabase/migrations/`, kullanıcı tarafından bu sırayla uygulandı):

| Sıra | Dosya | İçerik |
| --- | --- | --- |
| 1 | `20261128130000_create_study_rooms.sql` | `private` şeması; `rooms`, `room_members`, `study_sessions`, `study_intervals`; `private.room_invites`, `private.heartbeats`; kilit ve temizlik fonksiyonları; RPC'ler; RLS; GRANT'ler |
| 2 | `20261128130100_study_rooms_realtime.sql` | `room_members` / `study_sessions` değişince `room:<id>` kanalına "room_changed" broadcast'i gönderen trigger (`realtime.send`); `realtime.messages` okuma politikası (yalnızca aktif üyeler, yalnızca broadcast) |
| 3 | `20261128130200_schedule_stale_cleanup.sql` | `pg_cron` ile dakikada bir `private.cleanup_stale_all()`. **Önce** Database → Extensions → pg_cron etkinleştirilmeli; etkin değilse dosya açıklayıcı bir hata verir |

### İnceleme düzeltmeleri (kullanıcının SQL incelemesi sonrası, 2026-11-28)

| # | Sorun | Düzeltme |
| --- | --- | --- |
| 1 | Eşzamanlı RPC'ler, sekmeler arası yarış, deadlock ve çift süre riski | Kullanıcı başına transaction advisory lock (`private.lock_user`). Kilit sırası: kullanıcı → lobi satırı → oturum satırı. Üyelik, kilit alındıktan sonra kontrol edilir; lobiden ayrıldıktan sonra başka sekmeden oturum açılamaz. Önceki `unique_violation` yakalayıcıları kaldırıldı (artık gerekmiyor) |
| 2 | Temizliğin eski heartbeat bilgisiyle yeni güncellenmiş oturumu kapatması | Temizlik başka kullanıcılar için `pg_try_advisory_xact_lock` ve `FOR UPDATE SKIP LOCKED` kullanır (hiç beklemez); kilit alındıktan sonra `private.expire_user_if_stale` heartbeat'i ve oturumu yeniden okuyarak karar verir. Heartbeat yalnızca kullanıcı kilidi altında güncellendiği için okunan değer kesindir |
| 3 | Kopmuş kullanıcı `leave_room` çağırınca bağlantısız sürenin çalışmaya eklenmesi | `leave_room` (ve tüm kullanıcı RPC'leri) önce `expire_user_if_stale` çalıştırır: 150 sn'yi aşan kopukluk varsa oturum son sinyal anında kapanır, ayrılma ondan sonra yapılır |
| 4 | Temizliğin yalnızca RPC'lerde tetiklenmesi | `pg_cron` görevi (dosya 3), dakikada bir. Kimse işlem yapmasa da oturumlar en geç ~150 sn + 1 dk içinde kapanır |
| 5 | RLS fazla geniş | `room_members`: kendi tüm satırları + aynı lobinin yalnızca aktif üyelikleri. `study_sessions`: kendi tüm oturumları + aynı lobinin yalnızca aktif oturumları. `rooms`: açık lobiler + kullanıcının bulunduğu/bulunmuş olduğu lobiler |
| 6 | Realtime yetki önbelleği; presence'a güven | Presence ve `postgres_changes` kaldırıldı. Kanala yalnızca veritabanı trigger'ı, içinde yalnızca lobi kimliği olan "room_changed" sinyali yazar; istemciler yazamaz. Veri her zaman `get_room_state` ile okunur (her çağrıda aktif üyelik kontrolü). Çevrim içi bilgisi sunucudaki son bağlantı sinyalinden (100 sn) hesaplanır |
| 7 | Bilinçli çıkışta oturumun açık kalması | Çıkışta önce `leave_room` (en fazla 4 sn), sonra hesaptan çıkış; ayrılma başarısız olsa da çıkış denenir |
| 8 | `private` şemasındaki tüm fonksiyonlardan toplu `revoke` | Yalnızca bu migration'larda oluşturulan fonksiyonlar imzalarıyla tek tek `revoke` edildi; RLS/Realtime için gereken üçü (`is_active_member`, `has_room_membership`, `can_access_room_topic`) `authenticated`'a açıldı |
| 9 | İki dosyanın birlikte tutarlılığı | Realtime dosyası artık yayın (publication) değiştirmiyor; trigger fonksiyonu `private` şemasında ve izinleri kapalı; bildirim hatası asıl işlemi geri almıyor; istemci INSERT politikası kaldırıldı; `finalize_session` oturum satırını kilitleyip zaten kapalıysa hiçbir şey yapmıyor |

Kalan teorik risk: iki kullanıcının 10 dk'dan uzun süre kopuk kalıp aynı anda birbirlerinin eski lobisine katılmaya çalışması deadlock'a yol açabilir; PostgreSQL bunu algılayıp isteklerden birini hata ile sonlandırır, veri tutarlılığı bozulmaz.

Veri modeli:

| Tablo | Önemli alanlar | İstemci erişimi |
| --- | --- | --- |
| `rooms` | `name` (3–60), `topic` (2–60), `description` (≤300), `capacity` (2–20), `visibility` (`public`/`private`), `created_by`, `closed_at` | SELECT: açık lobiler + bulunulan/bulunulmuş lobiler |
| `room_members` | `room_id`, `user_id`, `role` (`owner`/`member`), `joined_at`, `left_at` | SELECT: kendi tüm satırları + aynı lobinin yalnızca aktif üyelikleri |
| `study_sessions` | `status` (`active`/`completed`/`interrupted`), `current_kind` (`focus`/`break`), `current_started_at`, `started_at`, `ended_at`, `focus_seconds`, `break_seconds` | SELECT: kendi tüm oturumları + aynı lobinin yalnızca aktif oturumları |
| `study_intervals` | `session_id`, `user_id`, `room_id`, `kind`, `started_at`, `ended_at` (UTC) | SELECT: yalnızca kendi |
| `private.room_invites` | `room_id`, `code` | Erişim yok (yalnızca RPC) |
| `private.heartbeats` | `user_id`, `last_seen_at` | Erişim yok (yalnızca RPC) |

RPC fonksiyonları (yalnızca `authenticated`; `anon` ve `public` için `revoke`):

| Fonksiyon | Görev |
| --- | --- |
| `create_room` | Lobi oluşturur, çağıranı kurucu üye yapar, davetli lobide kod üretir |
| `list_public_rooms` | Açık lobileri arama ile listeler (üye sayısıyla) |
| `join_public_room` / `join_room_with_code` | Kapasite ve tek aktif lobi kontrolüyle katılım (lobi satırı kilitlenir) |
| `leave_room` | Aktif oturumu bitirir, üyeliği kapatır, boş kalan lobiyi kapatır |
| `get_room_invite_code` | Davet kodunu yalnızca aktif üyelere verir |
| `get_my_room` / `get_room_state` | Kullanıcının lobisi; lobideki üyeler, durumları, bugünkü çalışma toplamları |
| `start_focus` / `start_break` / `end_session` | Durum geçişleri; aralıklar sunucu zamanıyla açılıp kapanır, süreler sunucuda hesaplanır |
| `heartbeat` | Bağlantı sinyali; önce kendi kopmuş oturum/üyeliğini kapatır |

Tüm kullanıcı RPC'leri aynı kalıbı izler: `private.lock_user` → `private.expire_user_if_stale` → işlem.

**Frontend:**

| Dosya | Amaç |
| --- | --- |
| `src/lib/roomsApi.js` | RPC çağrıları ve veri dönüştürme |
| `src/lib/roomErrors.js` | Lobi hata kodlarının Türkçe mesajları |
| `src/lib/studyTime.js` | Sayaç hesapları (sunucu zaman damgasından), saat biçimi, durum etiketleri |
| `src/hooks/useStudyRoom.js` | Aktif lobi, katılımcılar, Realtime kanalı ("room_changed" broadcast'i), 30 sn bağlantı sinyali, durum işlemleri, çıkış öncesi ayrılma (`leaveBeforeSignOut`). Uygulama kabuğunda bir kez çalışır |
| `src/hooks/usePublicRooms.js` | Açık lobi listesi ve arama |
| `src/hooks/useNow.js` | Ekrandaki sayaçlar için saniyelik zaman |
| `src/pages/RoomsPage.jsx` + `.css` | Lobi listesi / oluşturma / kodla katılma veya lobi ekranı |
| `src/features/rooms/` | `RoomList`, `CreateRoomForm`, `JoinByCodeForm`, `RoomView`, `StudyControls`, `ParticipantCard`, `InviteCodePanel`, `rooms.css`, `RoomView.css` |
| `src/features/home/FeaturedRoomCard.jsx` | Ana sayfa lobi kartı artık gerçek veri |
| `src/components/Header.jsx` | Üst bar araması lobi aramasını Çalışma Odaları sayfasına aktarır |
| `src/App.jsx` | `useStudyRoom`, Çalışma Odaları sayfası, arama parametresiyle gezinme |
| `src/lib/demoData.js` | Demo "Orman Kütüphanesi" lobisi ve demo katılımcıları kaldırıldı |

Sayaç ve bağlantı davranışı:

- Ekrandaki sayaç = sunucu zamanı (istemci saati + sunucudan ölçülen fark) − durumun başladığı sunucu zaman damgası. Her saniye yalnızca ekran güncellenir; veritabanına yazılmaz.
- Sayfa yenilenince veya sekme arka plandan dönünce durum sunucudan tekrar okunur; sayaç sıfırlanmaz.
- Aynı hesap iki sekmede: oturum veritabanında tektir (benzersiz indeks); iki sekme aynı oturumu gösterir, süre iki kez sayılmaz.
- Bağlantı sinyali 30 sn'de bir (sekme görünür olunca ve internet geri gelince hemen). 150 sn sinyal yoksa oturum son sinyal anında kesilir; 10 dk yoksa üyelik sonlanır.
- Kesilen oturumdan sonra kullanıcıya "Bağlantın bir süre kesildiği için…" bilgisi gösterilir.
- Lobiden ayrılırken aktif oturum varsa onay istenir.
- Diğer katılımcının son bağlantı sinyali 100 sn'den eskiyse "Bağlantı yok" gösterilir ve sayacı son sinyal anında durur (yalnızca görüntü; oturumu sunucu 150 sn'de kapatır).
- Hesaptan çıkışta önce lobiden ayrılınır (en fazla 4 sn beklenir), sonra çıkış yapılır.

### Profiller ve kalıcı hedefler

**SQL migration dosyaları** (`supabase/migrations/`, kullanıcı tarafından Supabase SQL Editor'da uygulandı):

| Dosya | İçerik |
| --- | --- |
| `20261128120000_create_profiles.sql` | `profiles` tablosu (`id` → `auth.users.id`, `username` benzersiz, `display_name`, `created_at`, `updated_at`). Kullanıcı adı biçimi: küçük harf/rakam/alt çizgi, 3–30 karakter. Yeni hesapta trigger ile otomatik profil. Mevcut hesaplar için profil oluşturma. RLS + GRANT'ler |
| `20261128120100_create_goals.sql` | `goals` tablosu (`id`, `user_id`, `title` 1–200 karakter, `is_completed`, `goal_date`, `created_at`). `(user_id, goal_date, created_at)` indeksi. RLS + GRANT'ler |

Kullanıcı adı üretimi: görünen addan türetilir ("Ayşe Nur" → `ayse_nur`; Türkçe harfler dönüştürülür; 3 karakterden kısaysa `ogrenci`). Çakışırsa rastgele 4 haneli ek, 10 denemeden sonra 8 karakterlik rastgele ek denenir. Benzersiz indeks ve `unique_violation` yakalama sayesinde eşzamanlı kayıtlarda aynı ad iki kez verilmez. E-posta görünen ada veya kullanıcı adına dönüştürülmez (görünen ad yoksa `Öğrenci`).

Güvenlik:

| Tablo | anon | authenticated |
| --- | --- | --- |
| `profiles` | Erişim yok | Tüm profilleri okuyabilir (arama/arkadaşlık için; tabloda e-posta yok). Yalnızca kendi profilinin `username` ve `display_name` alanlarını güncelleyebilir. Ekleme/silme yok (trigger ve cascade) |
| `goals` | Erişim yok | Yalnızca kendi hedeflerini okur, ekler, günceller (`title`, `is_completed`, `goal_date`), siler. `user_id` değiştirilemez |

- Otomatik API izinleri kapalı olduğu için tüm GRANT'ler açıkça yazıldı; önce `anon` ve `authenticated` izinleri `revoke` ile temizleniyor.
- Profil oluşturma fonksiyonları `security definer` ve `search_path = ''` ile tanımlı; `anon`/`authenticated` tarafından çağrılamaz (`revoke execute`).
- Secret / service_role anahtarı kullanılmadı.

**Frontend:**

| Dosya | Amaç |
| --- | --- |
| `src/lib/goalsApi.js` | `fetchGoalsForDate`, `createGoal`, `setGoalCompleted`, `deleteGoal` |
| `src/lib/profilesApi.js` | `fetchProfile` |
| `src/lib/dbErrors.js` | Veritabanı hatalarını Türkçe mesajlara çevirir (bağlantı yok, tablo yok, yetki yok, oturum süresi doldu) |
| `src/hooks/useGoals.js` | Bugünün hedeflerini yükler, ekler, tamamlar/geri alır, siler; yükleme/hata durumu, işlem sırasındaki hedefleri kilitler |
| `src/hooks/useProfile.js` | Profili yükler; yüklenemezse Auth bilgilerine düşer |
| `src/features/home/TodayFocusCard.jsx` + `.css` | Veritabanı durumları, silme butonu, ilerleme çubuğu, kaydırılabilir liste |
| `src/components/ProfileMenu.jsx` | Profil menüsünde `@kullanıcıadı` |

Davranış:

- İşlemler sunucu onayından sonra arayüze yansır (iyimser güncelleme yok). Başarısız işlem başarılı gösterilmez: hata mesajı çıkar, yazılan hedef metni korunur.
- Güncelleme ve silme işlemi sunucudan dönen satırla doğrulanır; hiçbir satır etkilenmediyse hata kabul edilir.
- Kart yalnızca bugünün (kullanıcının yerel tarihi) hedeflerini gösterir. Önceki günlerin hedefleri veritabanında kalır ama bu kartta görünmez.
- Görünen ad önce `profiles` tablosundan, yoksa Auth `user_metadata`'dan gelir.
- Kullanıcı değişince uygulama kabuğu yeniden kurulur; önceki kullanıcının hedefleri bellekte kalmaz.

### Hesap sistemi (Supabase Auth)

| Dosya | Amaç |
| --- | --- |
| `src/features/auth/AuthProvider.jsx` | Oturum yönetimi: `getSession` ile oturumu geri yükler, `onAuthStateChange` ile değişiklikleri dinler; `signUp`, `signIn`, `signOut` işlevleri ve `status` (`loading` / `signedIn` / `signedOut` / `unconfigured`) sağlar |
| `src/features/auth/AuthContext.js`, `useAuth.js` | Context ve hook (`useAuth()`) |
| `src/features/auth/authUser.js` | `isVerifiedUser` (e-postası onaylı mı), `getDisplayName` (user_metadata → yedek olarak e-postanın @ öncesi) |
| `src/features/auth/validation.js` | Form doğrulaması ve Türkçe mesajlar (ad 2–40 karakter, geçerli e-posta, şifre 8–72 karakter, şifreler eşleşmeli) |
| `src/features/auth/authErrors.js` | Supabase hata kodlarını Türkçe mesajlara çevirir (hatalı giriş, kayıtlı e-posta, zayıf şifre, çok fazla deneme, ağ hatası vb.) |
| `src/features/auth/AuthPage.jsx` + `.css` | Giriş/kayıt ekranı: masaüstünde solda orman illüstrasyonu + logo + slogan, sağda form kartı; 900px altında tek sütun ve kart içinde logo |
| `src/features/auth/LoginForm.jsx`, `SignUpForm.jsx` | Formlar; geçersiz alana odak, alan altı hata mesajı, gönderim sırasında butonlar kilitli |
| `src/features/auth/FormField.jsx`, `PasswordField.jsx` | Etiketli alanlar; şifre göster/gizle düğmesi |
| `src/features/auth/AuthLoading.jsx` + `.css` | Oturum kontrol edilirken gösterilen ekran; 0,4 sn gecikmeyle belirir, hızlı yüklemede görünmez |
| `src/components/ProfileMenu.jsx` + `.css` | Üst bardaki profil menüsü: ad, e-posta, "Çıkış yap" |
| `src/main.jsx`, `src/App.jsx` | `AuthProvider` sarmalayıcı; oturuma göre yükleme / giriş ekranı / uygulama |

Davranış:

- Oturum yoksa ana sayfa render edilmez; yalnızca giriş/kayıt ekranı açılır.
- Oturum Supabase istemcisinin varsayılan oturum saklama yöntemiyle korunur (sayfa yenilenince devam eder). Uygulama kendi hesap/şifre kaydı tutmaz.
- Yalnızca e-postası onaylı kullanıcı giriş yapmış sayılır (`isVerifiedUser`). Şu an Supabase kullanıcıları otomatik onaylıyor; doğrulama ileride açılırsa kayıt sonrası "e-postanı kontrol et" bilgisi gösterilir ve onaysız giriş reddedilir.
- Görünen ad kayıtta `user_metadata.display_name` alanına yazılır; yalnızca görüntüleme için kullanılır, yetkilendirmede kullanılmaz.
- Uygulama kabuğu `key={user.id}` ile render edilir: kullanıcı değişince hedefler, arama ve açık bölüm sıfırlanır.
- Çıkış `signOut({ scope: 'local' })` ile yapılır: yalnızca bu cihazdaki oturum kapanır.
- Şifre, token veya kişisel bilgi konsola yazdırılmaz.
- Bağlantı bilgileri eksikse giriş ekranında uyarı gösterilir ve formlar devre dışı kalır.

Değişen önceki davranışlar:

- Demo kullanıcı "Defne" kaldırıldı (`getCurrentUser`). Selamlama ve profil gerçek kullanıcı adını kullanıyor.
- Bugünkü Odak demo hedefleri kaldırıldı; gerçek kullanıcıya demo hedef gösterilmemesi için liste boş başlıyor.
- Avatar artık iki harfe kadar baş harf gösteriyor ("Ayşe Nur Kaya" → "AK").
- Profil adı ve avatar, açılır profil menüsüne taşındı.
- Ana sayfa altındaki not güncellendi: arkadaşlar, oda ve istatistikler örnek; hedefler yalnızca oturumda tutuluyor.

### Supabase bağlantı altyapısı

| Dosya | Amaç |
| --- | --- |
| `package.json` | `@supabase/supabase-js` ^2.119.2 eklendi (kullanıcı onayıyla) |
| `src/lib/supabaseClient.js` | `supabase` istemcisi ve `isSupabaseConfigured` bayrağı. Bilgiler eksik veya URL geçersizse istemci oluşturulmaz, `supabase` = `null` olur ve konsola uyarı yazılır; uygulama çökmez |
| `.env.example` | Değişken adları ve örnek yer tutucular; git'e yüklenebilir |
| `.env.local` | Gerçek bağlantı bilgileri (kullanıcı tarafından girildi); `.gitignore` (`.env.*` kuralı) sayesinde git'e yüklenmez |

Kullanılan değişkenler: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`. Yalnızca publishable anahtar kullanılmalı; secret / service_role anahtarı frontend'e yazılmamalı.

Supabase projesi (kullanıcının bildirdiği): ad StudyCircle, ücretsiz plan, Frankfurt bölgesi, Data API açık, otomatik RLS açık, otomatik tablo erişim izinleri kapalı.

İstemci hesap sistemi tarafından kullanılıyor (`src/features/auth/AuthProvider.jsx`).

### Ana sayfa ve navigasyon — uygulanan yapı

| Dosya / klasör | Amaç |
| --- | --- |
| `src/styles/tokens.css` | Sage & Wood paleti ve türetilmiş tonlar, köşe/gölge token'ları |
| `src/lib/demoData.js` | Tüm demo veriler + veri erişim fonksiyonları (`getFriends`, `getFeaturedRoom` vb.). Gerçek veri kaynağı geldiğinde yalnızca bu katman değişmeli |
| `src/lib/navigation.js` | Menü öğeleri (Ana Sayfa, Çalışma Odaları, Hedefler, Gelişim, Takvim, Arkadaşlar) |
| `src/lib/format.js` | Süre biçimlendirme (`12 sa 40 dk`), saate göre selamlama |
| `src/hooks/useGoals.js` | Hedef ekleme/işaretleme state'i (yalnız bellekte) |
| `src/components/` | `Sidebar`, `Header`, `Card`, `Avatar`, `DemoBadge`, `Icon` (özgün çizgisel ikon seti) |
| `src/components/illustrations/` | Özgün SVG yer tutucular: `LogoMark`, `ForestLandscape`, `LibraryRoom`, `Sprout` |
| `src/features/home/` | Ana sayfa kartları: `HeroCard`, `TodayFocusCard`, `FeaturedRoomCard`, `QuickActions`, `WeeklyProgressCard`, `StreakCard`, `FriendsSummaryCard` |
| `src/pages/` | `HomePage` (CSS Grid bento düzeni), `PlaceholderPage` (geliştirilmemiş bölümler) |
| `src/App.jsx` | Uygulama kabuğu; görünüm geçişi React state ile |

Geçici karşılama ekranı ("Çalışmaya Başla") kaldırıldı; yerini ana sayfa aldı (DESIGN.md §8 buna izin veriyor).

### Demo / gerçek ayrımı

| Öğe | Durum |
| --- | --- |
| Kullanıcı adı ve profil | **Gerçek** (Supabase Auth, `user_metadata.display_name`) |
| Arkadaşlar, oda katılımcıları | Kurgu demo veri |
| Haftalık süre grafiği, 5 günlük seri | Demo veri, "Demo" etiketiyle işaretli; gerçek hesaplama yok |
| Orman Kütüphanesi katılımcı sayısı | Demo katılımcı dizisinin uzunluğundan türetiliyor (8) |
| Bugünkü Odak hedefleri | **Gerçek** (Supabase `goals` tablosu; migration uygulandıktan sonra). Ekle, tamamla/geri al, sil |
| Arama | Çalışıyor; yalnızca demo oda ve arkadaş adlarında arar |
| Bildirim butonu | Devre dışı, "henüz kullanılamıyor" etiketli |
| Menü bölümleri (Ana Sayfa hariç) | Önizleme ekranı: "Bu bölüm henüz geliştirilmedi" |

### Çalışan etkileşimler

- Menüde bölümler arası geçiş; aktif öğe `aria-current="page"` ile belirgin. Geçişte odak ana içeriğe taşınıyor.
- "Katıl" ve "Çalışma Odasına Katıl" → Çalışma Odaları önizleme ekranı (oda ekranı henüz yok).
- "Hedef Belirle" → Bugünkü Odak kartındaki yeni hedef alanına odaklanır.
- "Planını Gör" → Takvim önizleme ekranı.
- "Tümünü Gör" → Arkadaşlar önizleme ekranı.
- Önizleme ekranlarında "Ana Sayfaya Dön".
- Arama sonuçlarına tıklayınca ilgili bölüme geçiş; Escape aramayı temizler.

### Geri alınabilir prototip kararları (kesin tasarım kararı değildir)

- Yönlendirme router kütüphanesiyle değil React state ile yapıldı (yeni paket yok; DESIGN.md §11 buna izin veriyor). URL değişmiyor.
- Kontrast için paletten türetilmiş tonlar eklendi: `--color-primary-strong #3F5A3D` (krem metinli butonlar; `#547451` üzerinde krem metin ~3,9:1 ile 4,5:1 hedefini karşılamıyordu), `--color-wood-dark #7A5F45` (avatar/illüstrasyon), `--color-text-muted #46584A` (yardımcı metin, yalnız krem/pastel yüzeylerde).
- Sol menü zemini `--color-text` (#293B2D), aktif öğe adaçayı zemin + koyu metin.
- Ana zemin adaçayı (`--color-bg`); kartlar krem ve pastel yeşil dönüşümlü.
- Referanstaki "Canlı" etiketi yerine "Demo" etiketi; "Seviye 14" ve "%18 geçen haftaya göre" bilgileri bilinçli olarak eklenmedi (rank onaylı değil, yüzdeler gerçek değil).
- Arkadaş kartındaki mesaj ikonları eklenmedi (mesajlaşma yok).
- Profil fotoğrafı yerine baş harfli daire yer tutucu.
- Duyarlı düzen kırılımları: 1200px (2 sütun), 900px (menü üstte, yatay kaydırmalı), 640px (tek sütun), 480px (profil adı gizlenir).
- Font: sistem sans-serif. İkonlar: projeye özel çizgisel SVG seti.

### Testler (2026-11-28)

- `npm run lint`: hatasız.
- `npm run build`: başarılı (CSS 13,4 kB, JS 241 kB / gzip 75 kB).
- Görsel kontrol: üretim derlemesi `vite preview` ile açılıp headless Chrome ile 1440px, 800px ve iframe içinde 390px / 360px genişlikte ekran görüntüsü alındı. Yatay taşma görülmedi. 1440px'te kart başlığının kırılması düzeltildi.
- **Yapılmadı:** Tıklama akışları (menü, hedef ekleme/işaretleme, arama, butonlar) tarayıcıda otomatik test edilmedi; aşağıdaki manuel kontroller gerekli. Test altyapısı yok.

### Testler — Supabase altyapısı (2026-11-28)

- `npm install @supabase/supabase-js`: 9 paket eklendi, 0 güvenlik açığı.
- `npm run lint`: hatasız. `npm run build`: başarılı; çıktı öncekiyle aynı (istemci henüz kullanılmadığı için pakete girmiyor).
- `supabaseClient.js` Vite üzerinden üç durumda yüklendi:
  - boş `.env.local` → çökme yok, `supabase = null`, uyarı yazıldı
  - geçersiz URL → çökme yok, `supabase = null`, uyarı yazıldı
  - örnek değerler → istemci oluşturuldu
- `git check-ignore` ile `.env.local` dosyasının git'e girmediği doğrulandı.
### Testler — Gerçek Supabase bağlantısı (2026-11-28)

Bağlantı bilgileri kullanıcı tarafından `.env.local` dosyasına girildi. Test, proje dışındaki geçici bir Node.js betiğiyle yapıldı. Betik anahtarları yazdırmadı, veritabanına dokunmadı ve yalnızca okuma amaçlı Auth uç noktalarını çağırdı.

| Kontrol | Sonuç |
| --- | --- |
| `VITE_SUPABASE_URL` ve `VITE_SUPABASE_PUBLISHABLE_KEY` yükleniyor | Evet, ikisi de dolu |
| URL https ve `supabase.co` alan adında | Evet |
| Anahtar türü | Publishable (`sb_publishable_`). Secret / service_role değil |
| `supabaseClient.js` → `isSupabaseConfigured` | `true`; istemci ve `auth` modülü oluştu |
| `GET /auth/v1/health` | HTTP 200 (ikinci çalıştırmada; ilk çalıştırmada bağlantı zaman aşımı, bkz. Hatalar) |
| `GET /auth/v1/settings` (publishable anahtarla) | HTTP 200; e-posta ile giriş sağlayıcısı açık |
| Aynı istek geçersiz anahtarla | HTTP 401 (anahtar sunucuda gerçekten doğrulanıyor) |
| `supabase.auth.getSession()` | Hata yok, aktif oturum yok (beklenen) |
| `.env.local` git durumu | `.gitignore` (`.env.*`) ile yok sayılıyor; git geçmişinde hiç yer almadı |

Tablo, kullanıcı veya Auth ayarı oluşturulmadı; uygulama kodu ve tasarım değişmedi.

### Testler — Hesap sistemi (2026-11-28)

Yapılanlar:

- `npm run lint`: hatasız.
- `npm run build`: başarılı (CSS 18,9 kB, JS 471 kB / gzip 135 kB; supabase-js artık pakette).
- Auth ayarları okundu (`/auth/v1/settings`, HTTP 200): e-posta sağlayıcısı açık, yeni kayıt açık, **`mailer_autoconfirm` açık** (e-posta doğrulaması zorunlu değil). Panelde değişiklik gerekmiyor.
- Gerçek istemciyle var olmayan bir e-postayla giriş denendi (hesap oluşturmaz): oturum açılmadı, hata `invalid_credentials` (HTTP 400), arayüz mesajı "E-posta adresi veya şifre hatalı."
- Yardımcı fonksiyonlar Vite üzerinden çalıştırılarak kontrol edildi: kayıt/giriş doğrulama mesajları, geçerli formda hata yok, `getInitials` ("ayşe nur kaya" → "AK", "Mert" → "M"), `isVerifiedUser` (onaylı → true, onaysız → false), `getDisplayName` (metadata ve e-posta yedeği), ağ hatası mesajı.
- Ekran görüntüsü: oturumsuz açılışta giriş ekranı geliyor; 1440px ve iframe içinde 390px/360px genişlikte düzen doğru, taşma yok.

Claude tarafından gerçek hesap oluşturulmadı (kullanıcının isteği).

**Kullanıcının manuel testi (2026-11-28) — kullanıcının bildirdiği sonuçlar:**

- Farklı hesaplar oluşturuldu: başarılı.
- Bu hesaplarla giriş ve çıkış: başarılı.
- Hesap değiştirince hedeflerin silinmesi doğrulandı. Hedefler henüz veritabanına bağlı olmadığı için beklenen davranış.

Aşağıdaki kontrol listesinde yalnızca kullanıcının açıkça bildirdiği maddeler işaretlendi; diğer maddeler için ayrı bir sonuç bildirilmedi.

### Manuel kontrol listesi — Hesap sistemi

`npm run dev` ile uygulamayı açın. Test için gerçek erişiminiz olan bir e-posta veya `+` takısı kullanın (ör. `adiniz+test1@gmail.com`).

Kayıt:

- [ ] İlk açılışta giriş ekranı geliyor; ana sayfa görünmüyor
- [ ] "Kayıt ol" kayıt formunu açıyor; "Giriş yap" geri dönüyor
- [ ] Boş form gönderilince dört alanda Türkçe hata çıkıyor, imleç ilk hatalı alana gidiyor
- [ ] 7 karakterli şifre → "Şifre en az 8 karakter olmalı."
- [ ] Farklı şifre tekrarı → "Şifreler birbiriyle eşleşmiyor."
- [ ] "Göster" / "Gizle" iki şifre alanında ayrı ayrı çalışıyor
- [x] Geçerli bilgilerle "Hesap oluştur" çalışıyor (farklı hesaplar oluşturuldu)
- [ ] Selamlamada ve profil menüsünde girilen görünen ad, avatarda baş harfler var
- [ ] Supabase panelinde **Authentication → Users** altında kullanıcı görünüyor
- [ ] Aynı e-postayla tekrar kayıt → "Bu e-posta adresiyle kayıtlı bir hesap zaten var."

Giriş / çıkış / oturum:

- [ ] Profil menüsü açılıyor; ad ve e-posta görünüyor; dışarı tıklama ve Escape menüyü kapatıyor
- [x] "Çıkış yap" çalışıyor
- [ ] Yanlış şifre → "E-posta adresi veya şifre hatalı."
- [x] Doğru bilgilerle giriş çalışıyor
- [x] Ana sayfadayken sayfayı yenile (F5) → oturum devam ediyor (kullanıcı tarafından test edildi, 2026-11-28)
- [x] Hedef ekle → çıkış yap → başka bir hesapla giriş yap → hedefler boş
- [ ] Tarayıcı konsolunda şifre, token veya e-posta yazdırılmıyor (yalnızca hata yoksa boş olmalı)
- [ ] Mobil genişlikte (tarayıcı geliştirici araçları, 390px) giriş ve kayıt formları rahat kullanılıyor

- Kullanıcının bildirdiği ek test (2026-11-28): F5 sonrasında oturum korunuyor — başarılı.

### Testler — Profiller ve kalıcı hedefler (2026-11-28)

Yapılanlar:

- `npm run lint`: hatasız.
- `npm run build`: başarılı (CSS 20,9 kB, JS 476 kB / gzip 137 kB).

Claude tarafından yapılmayanlar:

- SQL'i Claude çalıştırmadı; veritabanı testleri kullanıcı tarafından yapıldı (aşağıda).
- Bugünkü Odak kartının otomatik görsel testi: headless Chrome Vite geliştirme sunucusunda takıldı ve kullanıcının isteğiyle atlandı. Görsel kontrolü kullanıcı manuel yaptı.

**Kullanıcının uygulama ve testleri (2026-11-28) — kullanıcının bildirdiği sonuçlar:**

- Her iki migration SQL Editor'da başarıyla çalıştı.
- Kontrol sorgusu: kullanıcı sayısı 2, profil sayısı 2, `profiles_rls` = true, `goals_rls` = true.
- Kalıcı hedef sisteminin bütün manuel testleri başarılı: hedef ekleme, tamamlama, silme, F5 sonrası kalıcılık, farklı hesapların hedeflerinin ayrılması, kaydırılabilir hedef listesi.

### Testler — Çalışma lobileri (2026-11-28)

Yapılanlar:

- `npm run lint`: hatasız (iki lint hatası bulundu ve düzeltildi, bkz. Hatalar).
- `npm run build`: başarılı. CSS 29,8 kB; JS 501 kB / gzip 143 kB. **Vite uyarısı:** paket 500 kB eşiğini aştı (hata değil).
- Supabase istemcisinin Realtime token'ını oturumdan aldığı paket kaynağından doğrulandı (`accessToken: this._getAccessToken`).
- İnceleme düzeltmelerinden sonra: `npm run lint` hatasız (bir kullanılmayan parametre hatası düzeltildi), `npm run build` başarılı (JS 501 kB, aynı Vite uyarısı).

**Kullanıcının Supabase'de yaptıkları (kullanıcı bildirimi, 2026-11-28):**

- `pg_cron` eklentisi etkinleştirildi.
- Üç migration SQL Editor'da sırayla ve hatasız uygulandı.
- Realtime → "Allow public access" kapatıldı.
- Kontrol sorgusu beklenen değerleri verdi: `4`, `true`, `2`, `1`, `1` (4 tablo, RLS açık, 2 trigger, 1 kanal politikası, 1 cron görevi).
- İki hesapla yapılan manuel testler başarılı (işaretli maddeler aşağıdaki listede).

**Manuel testte bulunan arayüz sorunu ve düzeltmesi:** Bağlantısı kopan katılımcının oturumu zaman aşımıyla kapanınca kartında yalnızca "Hazırlanıyor" yazıyordu. Artık bağlantısı olmayan katılımcıda durum ne olursa olsun "Bağlantı yok" gösteriliyor (`RoomView.jsx`). Bu düzeltme kodlandı; kullanıcı tarafından henüz yeniden test edilmedi.

**Yapılmadı (başarılı olarak işaretlenmemeli):**

- Doğrudan API güvenlik testleri (tablolara doğrudan yazma denemesi, üye olmadan `get_room_state` / `get_room_invite_code` çağrısı, RLS ile başka kullanıcının geçmişini okuma denemesi).
- Eşzamanlı kapasite testleri (son boş yere aynı anda katılma) ve diğer eşzamanlılık/kilit/deadlock senaryoları.
- Aynı hesapla iki sekme testleri; internet kesip geri gelme senaryoları; `cron.job_run_details` kontrolü.
- Otomatik ekran görüntüsü testi (kullanıcı kararı); görsel kontrol kullanıcıda.

### Manuel kontrol listesi — Çalışma lobileri (iki hesapla, SQL uygulandıktan sonra)

İşaretli maddeler kullanıcının bildirdiği sonuçlardır; bildirilmeyenler işaretsiz bırakıldı.

Hazırlık: Hesap A ve Hesap B. Farklı tarayıcılar, biri gizli pencere veya iki cihaz kullanın.

Lobi oluşturma ve katılma:

- [x] A: Çalışma Odaları → herkese açık lobi oluştur (kapasite 2) → lobi ekranı açılıyor, A "Kurucu" ve "Sen" etiketli
- [x] B: lobiyi listede görüyor (1/2 kişi), aramada adıyla ve konusuyla bulunuyor
- [x] B: "Katıl" → lobi ekranı açılıyor; A'nın ekranında B sayfa yenilemeden beliriyor
- [ ] Kapasite: üçüncü bir hesap (C) aynı lobiye katılamıyor ("Bu lobi dolu"); listede "Dolu" görünüyor
- [ ] B lobideyken başka bir lobiye katılmaya çalışınca reddediliyor ("Zaten bir lobidesin…")

Canlı durum ve sayaç:

- [x] A: "Çalışmaya başla" → A'nın sayacı artıyor; B'nin ekranında A "Çalışıyor" ve süresi artıyor
- [x] A: "Molaya geç" → B'de A "Molada"; A'nın çalışma süresi duruyor, mola süresi sayıyor
- [x] Mola sırasında A'nın "Bugünkü toplam çalışman" artmıyor
- [x] A: "Çalışmaya dön" → çalışma süresi kaldığı yerden toplamaya devam ediyor (bugünkü toplam)
- [x] A: "Oturumu bitir" → "Hazırlanıyor"; bugünkü toplam korunuyor
- [x] B: "Lobiden ayrıl" → A'nın ekranında B kayboluyor
- [x] Lobiden ayrılıp başka bir lobi oluşturunca bugünkü çalışma süresi korunuyor

Davetli lobi:

- [x] A: davetli lobi oluştur → davet kodu görünüyor
- [ ] "Kopyala" butonu çalışıyor (ayrıca bildirilmedi)
- [ ] Davetli lobi açık lobi listesinde görünmüyor (ayrıca bildirilmedi)
- [x] B: yanlış kod → "Davet kodu geçersiz"
- [x] B: doğru kod → lobiye katılıyor

Yenileme, bağlantı ve sekmeler:

- [x] Çalışırken F5 → sayaç sıfırlanmadan devam ediyor
- [ ] Aynı hesap iki sekmede: birinde mola → diğerinde de mola görünüyor; bugünkü toplam iki kat artmıyor
- [ ] Sekmeyi birkaç dakika arka planda bırak → döndüğünde sayaç doğru
- [ ] Çalışırken interneti 3 dk kes → bağlanınca oturumun sonlandırıldığı bilgisi çıkıyor; süre kesinti anına kadar sayılmış
- [ ] Çalışırken interneti 3 dk kes → internet gelince hemen "Lobiden ayrıl" → bağlantısız 3 dk çalışma süresine eklenmemiş (SQL Editor'da `study_sessions.focus_seconds` kontrolü)
- [x] Çalışırken tarayıcıyı kapat → diğer hesapta bağlantı kopması algılanıyor
- [x] Bağlantı kopunca çalışma oturumu sonlandırılıyor (kullanıcı bildirimi; pg_cron mu RPC mi tetikledi ayrıca ölçülmedi)
- [x] Tarayıcı kapalı kalınca ~10 dk sonra lobiden otomatik çıkarılıyor
- [ ] Oturumu zaman aşımıyla kapanan kopuk katılımcıda "Bağlantı yok" görünüyor (düzeltme sonrası tekrar test edilmeli)
- [ ] Bir sekmede "Lobiden ayrıl", hemen ardından diğer sekmede "Çalışmaya başla" → ikinci işlem reddediliyor ("Bu lobinin üyesi değilsin")
- [x] Çalışırken profil menüsünden "Çıkış yap" → lobiden ayrılıyor
- [ ] Canlı bağlantı göstergesi "Canlı bağlantı açık" diyor

pg_cron kontrolü (SQL Editor):

- [x] `cron.job` içinde `studycircle-cleanup-stale` görevi var (kontrol sorgusunda `cron_gorevi = 1`)
- [ ] `select status, return_message, start_time from cron.job_run_details order by start_time desc limit 5;` → `succeeded`

Kalıcılık ve güvenlik (Supabase SQL Editor):

- [ ] `select * from public.study_intervals order by started_at desc limit 20;` → çalışma ve mola aralıkları UTC zamanlarla kayıtlı
- [ ] `select status, focus_seconds, break_seconds from public.study_sessions order by started_at desc limit 5;` → biten oturumlarda süreler dolu, mola çalışmaya eklenmemiş
- [ ] Tarayıcı konsolunda (giriş yapmış B ile) `supabase.from('study_sessions').update({ focus_seconds: 99999 })` benzeri doğrudan yazma denemesi reddediliyor (tabloda UPDATE izni yok). Not: uygulama `supabase` nesnesini global yapmıyor; bu test geliştirici araçlarıyla ayrıca hazırlanmalı.
- [ ] B, üyesi olmadığı davetli lobinin `get_room_state` / `get_room_invite_code` çağrılarında `not_member` hatası alıyor

### Testler — Canlı lobi sohbeti (2026-11-28)

Yapılanlar:

- `npm run lint`: hatasız.
- `npm run build`: başarılı. CSS 32,8 kB; JS 508 kB / gzip 145 kB. Vite 500 kB uyarısı sürüyor (hata değil).
- İnceleme düzeltmelerinden sonra: `npm run lint` hatasız, `npm run build` başarılı (JS 508 kB, aynı uyarı).


**Kullanıcının Supabase'de yaptıkları (kullanıcı bildirimi, 2026-11-28):**

- `20261128140000_create_room_chat.sql` SQL Editor'da başarıyla uygulandı.
- Kontrol sorgusu beklenen değerleri verdi: `1`, `true`, `1`, `2`, `1` (tablo, RLS açık, trigger, 2 RPC, cron görevi).
- İki hesapla yapılan 10 manuel testin tamamı başarılı (işaretli maddeler aşağıda).

**Yapılmadı (başarılı olarak işaretlenmemeli):**

- Otomatik mesaj temizliğinin gerçekten çalışması (`cleanup_room_messages`, `cron.job_run_details`).
- Doğrudan API güvenlik testleri (üye olmayan hesapla RPC çağrısı, tabloya doğrudan erişim).
- Eşzamanlı mesaj gönderimi (numara/commit sırası) ve gönderme–ayrılma yarışı.
- Bağlantı kesintisinde eksik mesajların bağlantı sinyaliyle alınması.
- Otomatik ekran görüntüsü testi (kullanıcı kararı); görsel kontrol kullanıcıda.

### Manuel kontrol listesi — Canlı lobi sohbeti (iki hesapla, SQL uygulandıktan sonra)

İşaretli maddeler kullanıcının bildirdiği sonuçlardır; bildirilmeyenler işaretsiz bırakıldı.

Uygulama: SQL Editor'da `20261128140000_create_room_chat.sql` dosyasının tamamını çalıştırın. Kontrol sorgusu (veri değiştirmez):

```sql
select
  (select count(*) from pg_tables where schemaname = 'public' and tablename = 'room_messages') as tablo,
  (select relrowsecurity from pg_class where oid = 'public.room_messages'::regclass) as rls_acik,
  (select count(*) from pg_trigger where tgname = 'room_messages_notify') as trigger,
  (select count(*) from pg_proc where proname in ('send_room_message', 'get_room_messages')) as rpc,
  (select count(*) from cron.job where jobname = 'studycircle-cleanup-chat') as cron_gorevi;
```

Beklenen: `1`, `true`, `1`, `2`, `1`.

Temel mesajlaşma:

- [ ] A ve B aynı lobide; sohbet paneli açık, "Henüz mesaj yok" görünüyor
- [x] A mesaj gönderiyor, B alıyor (mesaj gönderme ve alma)
- [x] B'nin ekranında mesaj sayfa yenilemeden (F5 yapmadan) beliriyor
- [x] Karşılıklı mesajlaşma (A ↔ B)
- [ ] Kendi mesajın sağda, koyu yeşil balonda, "Sen" ve saatle; karşı tarafınki solda ad, avatar ve saatle (görsel ayrıntı ayrıca bildirilmedi)
- [ ] Shift+Enter yeni satır ekliyor; satır sonları mesajda korunuyor
- [ ] Boş veya yalnızca boşluk içeren mesaj gönderilmiyor (buton devre dışı)
- [ ] 500 karakterden fazla yazılamıyor; sayaç "0 karakter kaldı" gösteriyor
- [ ] `<b>deneme</b>` veya `<script>` içeren mesaj düz metin olarak görünüyor, yorumlanmıyor
- [ ] Çok uzun tek kelime (ör. 200 harf) balondan taşmıyor

Geçmiş ve verimlilik:

- [x] F5 sonrası mesaj geçmişi korunuyor
- [x] Sohbet paneli açılıp kapanıyor
- [x] Panel kapalıyken gelen mesajlar panel tekrar açılınca görünüyor
- [ ] 60'tan fazla mesaj varken ilk açılışta yalnızca son 50 görünüyor
- [ ] Geliştirici araçları → Network: yeni mesaj gelince yalnızca `get_room_messages` çağrısı `p_after_id` dolu olarak gidiyor; geçmiş tekrar istenmiyor
- [ ] Sohbet gizliyken mesaj gelince ağ isteği yok; panel açılınca tek istekle yeni mesajlar geliyor
- [ ] Yukarı kaydırıp eski mesaj okurken yeni mesaj gelince konum korunuyor; alttayken en alta kayıyor
- [ ] A ve B aynı anda birkaç mesaj gönderiyor → iki ekranda da bütün mesajlar aynı sırayla görünüyor, eksik yok
- [ ] B'nin internetini ~20 sn kes, bu sırada A mesaj göndersin, sonra bağlantıyı aç → mesajlar en geç ~30 sn içinde (bağlantı sinyaliyle) geliyor
- [ ] Network: bağlantı sinyali (`heartbeat`) sırasında yeni mesaj yoksa `get_room_messages` isteği gitmiyor

Spam ve yetki:

- [x] 10 sn içinde 5 mesaj sınırı çalışıyor
- [x] Aynı mesajın art arda gönderilmesi engelleniyor
- [ ] B lobiden ayrılınca B'nin ekranında sohbet kapanıyor; A'nın mesajları B'ye gelmiyor
- [ ] B bir sekmede "Lobiden ayrıl", hemen ardından diğer sekmede mesaj gönder → mesaj reddediliyor ("Bu lobinin üyesi değilsin")
- [ ] Lobide olmayan bir hesap (C) tarayıcı konsolundan `get_room_messages` / `send_room_message` çağırınca `not_member` alıyor (geliştirici araçlarıyla ayrıca hazırlanmalı)
- [ ] C, `room_messages` tablosunu doğrudan okuyamıyor/yazamıyor (izin hatası)

Düzen ve mevcut özellikler:

- [x] Sohbet sırasında çalışma sayacı düzgün ilerliyor
- [x] Mola sırasında sohbet çalışmaya devam ediyor
- [ ] 1440px: üç sütun; 1024px: sohbet katılımcıların altında; 390px: tek sütun, yazma alanı rahat kullanılıyor
- [ ] Klavye ile Tab: "Sohbeti gizle/aç" → mesaj listesi → metin kutusu → Gönder; odak görünür

Temizlik (SQL Editor, isteğe bağlı):

- [ ] `select private.cleanup_room_messages();` hata vermeden bir sayı döndürüyor; `study_sessions`, `study_intervals`, `goals`, `profiles` satır sayıları değişmiyor
- [ ] Ertesi gün `select status, start_time from cron.job_run_details where command like '%cleanup_room_messages%' order by start_time desc limit 1;` → `succeeded`

### Manuel kontrol listesi — Profiller ve hedefler

İşaretli maddeler kullanıcının bildirdiği sonuçlardır. Kullanıcı kalıcı hedef sisteminin bütün manuel testlerinin başarılı olduğunu bildirdi; profil trigger'ına özgü maddeler için ayrı sonuç bildirilmedi, bu yüzden işaretsiz bırakıldı.

Veritabanı:

- [x] İki migration da SQL Editor'da hatasız çalıştı
- [x] `profiles` ve `goals` tablolarında RLS açık (`true`)
- [x] Mevcut her hesap için `profiles` satırı oluştu (2 kullanıcı, 2 profil)
- [ ] Yeni hesap oluşturunca `profiles` satırı otomatik açılıyor; `username` görünen addan türetilmiş
- [ ] Aynı görünen adla ikinci hesap → farklı `username` (ör. `ayse_nur_4821`)

Uygulama:

- [ ] Profil menüsünde `@kullanıcıadı` görünüyor
- [x] Hedef ekle → sayfayı yenile (F5) → hedef duruyor
- [x] Hedefi tamamla ve geri al → F5 sonrası durum korunuyor
- [x] Hedefi sil → F5 sonrası geri gelmiyor
- [x] Çıkış yap → tekrar giriş yap → kendi hedeflerin geri geliyor
- [x] Başka hesapla giriş yap → önceki hesabın hedefleri görünmüyor
- [x] İnternet bağlantısı kesikken hata yönetimi (kalıcı hedef sisteminin manuel testlerine dahil)

Bugünkü Odak tasarımı:

- [x] Hedef listesi kaydırılabilir; kart ve yanındaki kartlar boyutunu koruyor
- [x] Başlık, ilerleme çubuğu ve hedef ekleme alanı yerinde kalıyor
- [x] Uzun hedef metinleri ve mobil görünüm (kalıcı hedef sisteminin manuel testlerine dahil)

### Manuel kontrol listesi — Ana sayfa

- [ ] Menüdeki her öğe doğru ekranı açıyor, "Ana Sayfaya Dön" çalışıyor
- [ ] Hedef ekleme (boş metin eklenmiyor), işaretleme ve "x/y tamamlandı" sayacı
- [ ] "Hedef Belirle" yeni hedef alanına odaklanıyor
- [ ] Aramada "orman", "mert", olmayan bir kelime; Escape ile temizleme
- [ ] Klavye ile Tab gezintisi ve görünür odak çerçeveleri
- [ ] Uzun hedef metni eklenince kart taşmıyor
- [ ] Tarayıcı konsolunda hata yok

## Eksiklikler ve Bilinen Sorunlar

- Çalışma odası ekranı, odak sayacı, Hedefler/Gelişim/Takvim/Arkadaşlar ekranları yok (önizleme gösteriliyor).
- Hedefler sayfa yenilenince sıfırlanıyor (kalıcılık yok).
- Eksik görsel varlıklar: onaylı logo, favicon, orman manzarası, kütüphane odası ve filiz illüstrasyonları. Şu an özgün basit SVG yer tutucular var (`src/components/illustrations/`); onaylı görseller gelince değiştirilmeli.
- Mobilde menü yatay kaydırmalı; tüm öğeler ilk bakışta görünmüyor. Nihai mobil navigasyon kararı bekliyor.
- `src/assets/` boş; git tarafından takip edilmiyor.
- Lobi sisteminde doğrudan API güvenlik testleri ve eşzamanlı kapasite testleri yapılmadı.
- Lobi sohbetinde otomatik temizlik, doğrudan API güvenliği, eşzamanlı gönderim ve bağlantı kesintisinde eksik mesaj alma test edilmedi.
- Sohbette moderasyon yok: mesaj bildirme, silme, engelleme ve kurucu yetkisi bulunmuyor.
- Lobiye sonradan katılan kişi, katılmadan önce yazılmış son 50 mesajı görür (geri alınabilir prototip kararı).
- Her sohbet mesajı Supabase'in `realtime.messages` tablosuna bir sinyal satırı yazar (Supabase tarafından birkaç gün içinde temizlenir; uygulama yönetmez).
- Sohbet, lobi ekranından çıkınca kapanır; ana sayfaya geçip dönünce son 50 mesaj yeniden yüklenir.
- JS paketi 508 kB'a çıktı (Vite 500 kB uyarısı).
- Lobi kurucusunun ek yetkisi yok (lobi düzenleme, üye çıkarma); kurucu ayrılınca lobi diğer üyelerle devam eder, kuruculuk devredilmez.
- Davet kodu yenilenemiyor/iptal edilemiyor.
- Zamanlanmış temizlik `pg_cron` eklentisine bağlı; 3. migration uygulanmazsa temizlik yalnızca RPC çağrılarında yapılır ve kimse işlem yapmazsa kopmuş oturum veritabanında "active" kalır (süre hesabı yine son sinyal anına göre yapılır).
- 150 sn altındaki bağlantı kesintileri bağlı sayılır ve o süre çalışmaya eklenir (kabul edilen tolerans).
- Mobil tarayıcılar arka plandaki sekmeyi durdurursa oturum 150 sn sonra kesilir.
- Tarayıcı kapatılınca üyelik hemen değil, 10 dk sonra sonlanır; bu süre içinde kapasitede yer tutar.
- JS paketi 501 kB (Vite 500 kB uyarısı); kod bölme yapılmadı.
- Header'daki arkadaş arama sonuçları hâlâ demo.
- Bugünkü Odak yalnızca bugünün hedeflerini gösteriyor; tamamlanmamış dünkü hedeflerin ne olacağı kararlaştırılmadı.
- Profil düzenleme (görünen ad / kullanıcı adı değiştirme) arayüzü yok; veritabanı izni hazır.
- Kayıt sırasında görünen ad hem `user_metadata` hem `profiles` içinde tutuluyor; ileride profil düzenlenirse ikisi ayrışabilir (arayüz `profiles` değerini öncelikli kullanıyor).
- Şifre sıfırlama ("Şifremi unuttum"), görünen ad değiştirme ve hesap silme yok.
- `profiles` tablosu yok; görünen ad yalnızca `user_metadata` içinde.
- E-posta doğrulaması kapalı (hackathon prototipi kararı); sahte veya başkasına ait e-postayla kayıt mümkün.
- Supabase'in varsayılan e-posta gönderim limitleri düşüktür; doğrulama ileride açılırsa özel SMTP gerekebilir (doğrulanmadı, panelden kontrol edilmeli).
- JS paketi 471 kB'a çıktı (gzip 135 kB); şimdilik Vite uyarı eşiğinin altında.
- `.gitignore` içinde bazı kurallar tekrar ediyor; işlevsel sorun yaratmıyor.

## Sonraki Görevler

Supabase için:

- [x] Kullanıcı `.env.local` dosyasına bağlantı bilgilerini girdi; gerçek bağlantı test edildi
- [x] Hesap sistemi (Supabase Auth) kodlandı
- [x] Hesap sisteminin kullanıcı tarafından manuel testi: kayıt, giriş, çıkış, hesap değişiminde hedeflerin sıfırlanması
- [x] `profiles` ve `goals` için SQL migration'lar ve frontend bağlantısı hazırlandı
- [x] Kullanıcı migration'ları SQL Editor'da uyguladı; kalıcı hedef testleri başarılı
- [ ] Profil düzenleme ekranı (öncelik verilmedi)

**Ana geliştirme önceliği (kullanıcı kararı, 2026-11-28):**

- [x] Çalışma lobisi oluşturma (kullanıcı tarafından test edildi)
- [x] Lobilere katılma ve ayrılma (kullanıcı tarafından test edildi)
- [x] Katılımcıları anlık görme (kullanıcı tarafından test edildi)
- [x] Canlı çalışma süreleri (kullanıcı tarafından test edildi)
- [x] Çalışma ve mola durumları (kullanıcı tarafından test edildi)
- [x] Kullanıcı lobi migration'larını uyguladı ve iki hesaplı kontrol listesini yaptı
- [ ] Lobi doğrudan API güvenlik testleri ve eşzamanlı kapasite testleri
- [x] Canlı lobi sohbeti (kullanıcı tarafından test edildi)
- [x] Kullanıcı sohbet migration'ını uyguladı ve iki hesaplı testleri yaptı
- [ ] Sohbet: otomatik temizlik, doğrudan API güvenliği, eşzamanlı gönderim ve bağlantı kesintisi testleri
- [ ] **Sıradaki görev:** arkadaşlık ve profil özelleştirme sistemi: arkadaş ekleme, profil görüntüleme, profil özelleştirme, avatar, biyografi, isteğe bağlı ülke seçimi (henüz başlanmadı)
- [ ] İleride değerlendirilecek: sohbette resim ve PDF paylaşımı (karar verilmedi)

**Sonraki aşamalara bırakılanlar:** günlük seri, ustalık sistemi. (Türkiye Çalışma Ormanı haritası iptal edildi.)

Frontend için:

Önerilen sıra (DESIGN.md §8 demo akışı ve CLAUDE_TASK.md'ye göre; kullanıcı onayı bekliyor):

- [ ] Çalışma Odaları listesi ve Orman Kütüphanesi oda prototipi (katılımcı grid'i, katıl/ayrıl)
- [ ] Kişisel odak sayacı (başlat/duraklat/sürdür/sıfırla)
- [ ] Hedefler ekranı (ana sayfayla aynı state; düzenle/sil)
- [ ] Gelişim, Takvim, Arkadaşlar için basit demo görünümler

Ürün genelinde planlanan özellikler (öncelik sırası henüz belirlenmedi):

- [x] Hesap oluşturma ve giriş yapma (kodlandı; kullanıcı tarafından test edildi)
- [ ] Çalışma lobisi oluşturma
- [ ] Lobilere katılma
- [ ] Arkadaş ekleme
- [ ] Grup içi mesajlaşma
- [ ] Çalışma sayacı
- [ ] Günlük seri ve kişisel ilerleme

Açık tasarım kararları için `DESIGN.md` §13 ve `PROJECT_CONTEXT.md` → "Henüz Karar Verilmemiş Konular".

## Karşılaşılan Hatalar ve Çözümler

| Tarih | Hata | Sebep | Çözüm |
| --- | --- | --- | --- |
| 2026-11-28 | Headless Chrome'da 390px ekran görüntüsünde sayfa sağa taşmış görünüyordu | Chrome penceresi 390px'e kadar küçülmüyor; görüntü kırpılıyordu (uygulama hatası değil) | Sayfa 390px/360px genişliğinde iframe içinde açılarak doğrulandı; taşma yok |
| 2026-11-28 | Supabase testinin ilk çalıştırmasında `/auth/v1/health` isteği bağlantı zaman aşımına uğradı (`UND_ERR_CONNECT_TIMEOUT`) | Kesin sebep doğrulanmadı; aynı çalıştırmadaki sonraki istekler başarılı olduğu için ilk bağlantıya özgü geçici bir ağ gecikmesi olduğu düşünülüyor | Test tekrarlandı; tüm istekler HTTP 200. Kod değişikliği gerekmedi |
| 2026-11-28 | Lint: `react-hooks/set-state-in-effect` (useStudyRoom) | Lobi değişince katılımcıları yükleyen effect, state güncelleyen fonksiyonu doğrudan çağırıyordu | Ayrı effect kaldırıldı; ilk yükleme canlı kanal bağlantısı içinde, `await` sonrasında yapılıyor |
| 2026-11-28 | Lint: `no-useless-assignment` (FeaturedRoomCard) | Değişkene verilen ilk değer hiç kullanılmıyordu | İlk değer kaldırıldı |
| 2026-11-28 | Bugünkü Odak kartı çok hedef eklenince uzuyor, yanındaki kartların boyutunu bozuyordu (kullanıcının manuel testi) | Liste yüksekliği içerik kadar büyüyor ve grid satırını uzatıyordu | Liste alanına sabit yükseklik ve `overflow-y: auto`; başlık, ilerleme çubuğu ve form sabit (DESIGN.md §15.1). Görsel doğrulama kullanıcıda |
| 2026-11-28 | Headless Chrome ekran görüntüsü komutu takıldı (60 sn zaman aşımı) | `--virtual-time-budget` seçeneği, Vite geliştirme sunucusunun açık tuttuğu HMR bağlantısı nedeniyle bitmiyor olabilir (doğrulanmadı) | Komut durduruldu; kullanıcının isteğiyle otomatik görsel test atlandı |
| 2026-11-28 | `vite preview` başlatılamadı: "Found another Vite preview process" | Önceki oturumda başlatılan önizleme sunucusu kapanmamıştı (arka plan görevi durdurulsa da alt süreç çalışmaya devam etmişti) | Var olan sunucu ekran görüntüleri için kullanıldı, ardından süreç kapatıldı |
| 2026-11-28 | 1440px'te "Bugünkü Odak" başlığı iki satıra kırılıyordu | Dar sütunda başlık ile sayaç aynı satıra sığmıyordu | `.card-header` satır kaydırmalı yapıldı, başlık daralmıyor |
