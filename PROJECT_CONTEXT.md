# StudyCircle — Proje Bağlamı

## Amaç

StudyCircle, öğrencilerin sanal çalışma lobilerinde birlikte ders çalışmasını ve zamanla öz disiplin, özgüven ve iç motivasyon geliştirmesini amaçlayan bir eğitim platformudur. Sosyal bir online kütüphane gibi çalışır; akran desteğiyle düzenli çalışma alışkanlığı kazanmayı hedefler.

**Slogan:** Birlikte çalış, birlikte geliş.

**Temel prensip:** Önemli bir sorunu basit şekilde çözmek.

## Bağlam

- Eğitim Teknolojileri Hackathonu için geliştiriliyor.
- Geliştirici yarışmaya tek başına katılıyor.
- GitHub deposu: https://github.com/patatesyermisin/studycircle

## Teknolojiler

### Kullanılanlar

| Teknoloji | Sürüm (package.json) |
| --- | --- |
| React / React DOM | ^19.3.1 |
| Vite | ^8.4.0 |
| @vitejs/plugin-react | ^6.3.0 |
| ESLint | ^10.15.0 (react-hooks ve react-refresh eklentileriyle) |
| @supabase/supabase-js | ^2.119.2 |
| JavaScript, CSS | — |
| Git ve GitHub | — |

Geliştirme ortamında Node.js v24.20.0 kullanılıyor.

### Supabase (Auth, profiles ve goals kullanımda)

- **Proje:** StudyCircle, ücretsiz plan, Frankfurt bölgesi.
- **Ayarlar (kullanıcının bildirdiği):** Data API açık, otomatik RLS açık, otomatik tablo erişim izinleri kapalı.
- **Ayarlar (Auth API'den okunan, 2026-11-28):** E-posta sağlayıcısı açık, yeni kayıt açık, `mailer_autoconfirm` açık (e-posta doğrulaması zorunlu değil).
- **Frontend:** İstemci `src/lib/supabaseClient.js` içinde. `VITE_SUPABASE_URL` ve `VITE_SUPABASE_PUBLISHABLE_KEY` değişkenlerini `.env.local` dosyasından okur (şablon: `.env.example`). Bilgiler eksikse `supabase` = `null` olur; giriş ekranı uyarı gösterir ve formlar devre dışı kalır.
- **Auth:** E-posta + şifre ile kayıt, giriş, çıkış ve oturum koruma (`src/features/auth/`). Görünen ad `user_metadata.display_name` içinde.
- **Veritabanı (migration dosyaları `supabase/migrations/`, kullanıcı tarafından SQL Editor'da uygulandı, 2026-11-28):**
  - `profiles`: `id` (auth.users), benzersiz `username`, `display_name`, `created_at`, `updated_at`. Yeni hesapta trigger ile otomatik oluşur; mevcut hesaplar için de oluşturulur. E-posta içermez. Giriş yapmış kullanıcılar tüm profilleri okuyabilir (arama/arkadaşlık için). Profil özelleştirme migration'ı uygulanınca güncelleme yalnızca RPC'lerle yapılır (aşağıda).
  - `goals`: `id`, `user_id`, `title`, `is_completed`, `goal_date`, `created_at`. Kullanıcı yalnızca kendi hedeflerini okur/ekler/günceller/siler.
  - Tüm tablolarda RLS açık; otomatik API izinleri kapalı olduğu için GRANT'ler açıkça tanımlı; `anon` rolüne erişim yok.
- **Çalışma lobileri (kullanıcı tarafından uygulandı, 2026-11-28; `pg_cron` etkin, Realtime "Allow public access" kapalı):**
  - `20261128130000_create_study_rooms.sql`: `rooms`, `room_members`, `study_sessions`, `study_intervals`; `private` şemasında `room_invites` (davet kodları) ve `heartbeats` (bağlantı sinyalleri); yazma işlemleri için RPC fonksiyonları.
  - `20261128130100_study_rooms_realtime.sql`: `room_members` / `study_sessions` değişince `room:<id>` özel kanalına "room_changed" broadcast'i gönderen trigger; kanal için `realtime.messages` okuma politikası.
  - `20261128130200_schedule_stale_cleanup.sql`: `pg_cron` ile dakikada bir kopmuş oturum/üyelik temizliği (önce pg_cron eklentisi etkinleştirilmeli).
- **Lobi sohbeti (kullanıcı tarafından uygulandı, 2026-11-28):**
  - `20261128140000_create_room_chat.sql`: `room_messages` tablosu (düz metin, en fazla 500 karakter), `send_room_message` / `get_room_messages` RPC'leri, mevcut `room:<id>` kanalına "chat_message" sinyali gönderen trigger, günde bir çalışan mesaj temizliği (`pg_cron`, `studycircle-cleanup-chat`).
- **Profil özelleştirme ve arkadaşlık (kullanıcı tarafından uygulandı, 2026-11-29; kontrol sorgusu başarılı):**
  - `20261128150000_extend_profiles.sql`: `profiles` tablosuna `avatar_key`, `avatar_path`, `country_code`, `bio` (hepsi isteğe bağlı). Profil yalnızca RPC'lerle güncellenir (`update_my_profile`, `set_my_avatar`, `set_my_avatar_photo`); doğrudan UPDATE izni kaldırıldı. Storage: özel `avatars` bucket'ı (1 MB, JPEG/PNG/WebP) ve `storage.objects` politikaları.
  - `20261128150100_create_friendships.sql`: `friendships` (çift başına tek satır; `pending` / `accepted`), `private.friend_request_limits` (hız sınırı), `private.presence` (lobi dışı yaklaşık çevrim içi). RPC'ler: `search_users`, `get_user_profile`, `send_friend_request`, `respond_friend_request`, `cancel_friend_request`, `remove_friend`, `get_friends_overview`, `ping_presence`, `clear_presence`.
- **Özel mesajlaşma, engelleme, şikâyet (kullanıcı tarafından uygulandı, 2026-11-29; kontrol sorgusu 9/9):**
  - `20261129100000_create_direct_messages.sql`: `dm_conversations` (çift başına tek), `dm_messages` (metin / lobi daveti), `user_blocks`, `private.reports`; DM, okundu, özet, engelleme ve şikâyet RPC'leri; kullanıcı başına `user:<id>` Realtime kanalı ve politikası; `send_friend_request` ve `get_user_profile` engel kontrolüyle yeniden tanımlandı.
- **Sohbet fotoğrafları (kullanıcı tarafından uygulandı, 2026-11-29; kontrol sorgusu 14/14):**
  - `20261129120000_chat_images.sql`: `chat_images` (yalnızca Storage yolu + metadata), `room_messages` / `dm_messages` + `has_image`, özel `chat-images` bucket'ı (500 KB, WebP/JPEG) ve Storage politikaları, yükleme hakkı / fotoğraflı gönderim / istemci temizliği RPC'leri, günlük süresi dolanları işaretleme (`pg_cron`). `get_room_messages`, `dm_message_json`, `get_dm_overview`, `report_user` yeniden tanımlandı.
- **Henüz yok:** Şikâyet inceleme/moderasyon aracı; sohbet fotoğrafları için fiziksel Storage temizliği (Edge Function) ve içerik moderasyonu; lobi sohbeti mesaj şikâyeti; şifre sıfırlama.

### Yayın (2026-12-03)

- **Vercel:** uygulama yayında — https://studycircle-bice.vercel.app/ (kullanıcı tarafından kuruldu; ortam değişkenleri yalnızca `VITE_SUPABASE_URL` ve publishable anahtar). Canlı site testleri 10/10 başarılı (kullanıcı bildirimi).
- **Repolar:** geliştirme reposu https://github.com/patatesyermisin/studycircle (`origin`, `main`); hackathon teslim reposu https://github.com/ODTU-KALTEV/batuhan-mutlu (`hackathon` remote'u, yerel `hackathon-release` branch'inden `main`'e normal push; organizasyonun başlangıç commit'i korunur, force push yapılmaz).

## Planlanan Temel Özellikler

Durum etiketleri:

- **Çalışıyor (backend):** Supabase üzerinden gerçekten çalışıyor.
- **Çalışıyor (yerel):** Arayüzde gerçekten çalışıyor, ancak veri yalnızca tarayıcı belleğinde; kalıcılık ve backend yok.
- **Demo:** Arayüzde yalnızca örnek veriyle gösteriliyor; arkasında çalışan bir işlev yok.
- **Başlanmadı:** Kod yok.

| Özellik | Durum | Açıklama |
| --- | --- | --- |
| Hesap oluşturma ve giriş yapma | Çalışıyor (backend) | Supabase Auth ile e-posta + şifre kayıt, giriş, çıkış, oturum koruma. Kullanıcı farklı hesaplarla kayıt, giriş ve çıkışı test etti (2026-11-28). Şifre sıfırlama yok |
| Çalışma lobisi oluşturma | Çalışıyor (backend) | Herkese açık veya davetli; kapasite 2–20; kurucu otomatik üye. İki hesapla manuel test edildi (2026-11-28) |
| Lobilere katılma ve ayrılma | Çalışıyor (backend) | Açık lobi listesi ve arama, davet koduyla katılma, kapasite ve tek aktif lobi sunucuda kontrol edilir. Manuel test edildi; eşzamanlı kapasite testi yapılmadı |
| Katılımcıları anlık görme | Çalışıyor (backend) | Supabase Realtime: veritabanından gönderilen "yenile" sinyali (özel kanal) + RPC ile güncel durum. Bağlantısı kopan katılımcıda "Bağlantı yok" öncelikli gösterilir |
| Arkadaş ekleme | Çalışıyor (backend) | Kullanıcı adıyla arama; istek gönderme/iptal/kabul/ret; arkadaş silme; arkadaşların yaklaşık durumu (Çalışıyor / Molada / Çevrim içi / Çevrim dışı); arkadaşın herkese açık lobisine katılma. Kullanıcı testi (2026-11-29): arkadaşlık 13/13, otomatik güncelleme 5/5 başarılı; eşzamanlılık ve doğrudan API testleri yapılmadı |
| Profil özelleştirme ve görüntüleme | Çalışıyor (backend) | Görünen ad, kullanıcı adı, 150 karakter biyografi, isteğe bağlı ülke ve bayrak, 10 hazır avatar, profil fotoğrafı (Supabase Storage). Profil penceresi lobi, sohbet, arkadaş listesi ve aramadan açılır. Kullanıcı testi (2026-11-29): profil ve fotoğraf 10/10 başarılı; Storage temizliği ve yetki denemeleri yapılmadı |
| Özel mesajlaşma (DM), engelleme, şikâyet | Çalışıyor (backend) | Yalnızca karşılıklı arkadaşlar; bire bir, anlık, kalıcı; okunmamış sayısı ve menü rozeti; herkese açık lobi daveti; engelleme (arkadaşlığı ve istekleri kaldırır); profil ve gelen mesaj şikâyeti (moderasyon aracı yok) |
| Sohbet fotoğrafları (lobi + DM) | Çalışıyor (backend) | Mesaj başına bir fotoğraf (+ isteğe bağlı metin); istemcide 1600 px / 500 KB WebP'ye yeniden kodlama (EXIF atılır); gönderim öncesi önizleme; büyük önizleme penceresi. Amaç: soru fotoğrafıyla yardım isteme. İçerik moderasyonu yok. Kullanıcı testi (2026-11-29): 20/20 (lobi 7/7, DM 8/8, genel 5/5); ileri güvenlik, eşzamanlılık, Storage temizliği, EXIF, şikâyet kanıtı ve mobil doğrulanmadı |
| Grup içi mesajlaşma (canlı lobi sohbeti) | Çalışıyor (backend) | Temel özellik. Lobi üyeleri arasında gerçek zamanlı, kalıcı, düz metin sohbet; açılıp kapanan panel; spam engeli. İki hesapla 10 manuel test başarılı (2026-11-28). Otomatik temizlik, doğrudan API güvenliği, eşzamanlı gönderim ve bağlantı kesintisi testleri yapılmadı |
| Çalışma sayacı | Çalışıyor (backend) | Kişisel sayaç: Hazırlanıyor / Çalışıyor / Molada; süreler sunucu zaman damgalarından; geçmiş kalıcı. Manuel test edildi |
| Günlük seri ve kişisel ilerleme | Demo | Haftalık grafik ve 5 günlük seri örnek veridir; gerçek hesaplama yok |

Lobi sisteminde doğrudan API güvenlik testleri (RLS/RPC yetki denemeleri) ve eşzamanlı kapasite testleri henüz yapılmadı.

### Backend ile Çalışan İşlevler (Supabase Auth)

| İşlev | Not |
| --- | --- |
| Kayıt | Görünen ad, e-posta, şifre, şifre tekrar; Türkçe doğrulama. Kayıttan sonra doğrudan ana sayfa açılır |
| Giriş / çıkış | E-posta + şifre; çıkış yalnızca bu cihazdaki oturumu kapatır |
| Oturum koruma | Sayfa yenilenince oturum devam eder; oturum yoksa ana sayfa açılmaz |
| Kullanıcı adı ve avatar | Selamlamada ve profil menüsünde gerçek görünen ad ve `@kullanıcıadı`. Avatar: profil fotoğrafı → hazır avatar → baş harfler (profil migration'ı uygulandıktan sonra) |
| Bugünkü Odak hedefleri | Supabase `goals` tablosu: ekle, tamamla/geri al, sil. Sayfa yenilenince ve tekrar girişte korunur; hesaplar birbirinin hedeflerini görmez. Kullanıcı tarafından test edildi (2026-11-28) |

### Frontend'de Gerçekten Çalışan İşlevler (yerel, backend yok)

| İşlev | Not |
| --- | --- |
| Menüyle bölümler arası geçiş | Ana Sayfa, Çalışma Odaları ve Arkadaşlar dışındaki bölümler önizleme ekranı açar. Profil düzenleme profil menüsünden açılır |
| Üst bar araması | Lobi araması Çalışma Odaları sayfasına, kullanıcı adı araması Arkadaşlar sayfasına aktarılır (gerçek veri) |
| Hızlı işlemler | "Hedef Belirle" hedef alanına odaklanır; "Çalışma Odasına Katıl" lobi sayfasını açar; "Planını Gör" önizleme |
| Saate göre selamlama | Günaydın / İyi günler / İyi akşamlar |
| Responsive düzen | Masaüstü, tablet ve mobil; mobilde menü üstte ve yatay kaydırmalı |

### Yalnızca Demo Olarak Gösterilenler

- Bu Haftaki Gelişim grafiği ve toplam süre
- Çalışma serisi
- Bildirim butonu (devre dışı, "henüz kullanılamıyor" etiketli)

### Geliştirme Önceliği (kullanıcı kararı, 2026-11-28)

**Sıradaki ana geliştirme:**

1. Çalışma lobisi oluşturma
2. Lobilere katılma ve ayrılma
3. Katılımcıları anlık görme
4. Canlı çalışma süreleri
5. Çalışma ve mola durumları
6. Arkadaş ekleme

**Sonraki aşamalara bırakıldı:** Günlük seri, ustalık sistemi. (2026-11-29: güncel geliştirme sırasında 3. görev; bkz. "Kesinleşmiş Ürün Planı".)

İlk beş madde tamamlandı: SQL kullanıcı tarafından uygulandı, iki hesaplı manuel testler başarılı. Doğrudan API güvenlik testleri ve eşzamanlı kapasite testleri henüz yapılmadı.

**Öncelik değişikliği (kullanıcı kararı, 2026-11-28):** Canlı lobi sohbeti (grup sohbeti) artık StudyCircle'ın temel özelliklerinden biridir. Tamamlandı: SQL uygulandı, iki hesaplı manuel testler başarılı.

**Arkadaşlık ve profil özelleştirme sistemi:** tamamlandı (2026-11-29): SQL uygulandı; profil 10/10, arkadaşlık 13/13, otomatik güncelleme 5/5 test başarılı. Değişiklikler F5 gerekmeden yansıyor.

**Özel mesajlaşma (DM), engelleme ve şikâyet:** tamamlandı (2026-11-29): SQL uygulandı, kontrol sorgusu 9/9; mesajlaşma 10/10, masaüstü kaydırma, engelleme ve şikâyet 12/12, lobi daveti 6/6 test başarılı. Doğrudan API güvenliği, eşzamanlılık, bağlantı kesintisi ve mobil testleri doğrulanmadı.

**Bilinen hata (ÖNCELİKLİ, 2026-11-30'da araştırılacak):** çalışma oturumu kapatılmadan lobiden veya siteden ayrılınca çalışma süresi kaydedilmiyor gibi görünüyor; nedeni belirlenmedi (PROGRESS.md → Eksiklikler ve Bilinen Sorunlar).

**Sohbet fotoğrafları (lobi sohbeti ve DM):** tamamlandı (2026-11-29): SQL uygulandı, kontrol sorgusu 14/14, manuel testler 20/20. Yayın öncesi eksiklikler: fiziksel Storage temizliği, içerik moderasyonu, lobi mesajı şikâyeti, gerçek dosya içeriği doğrulaması.

**Sıradaki öncelikli görev:** oturum kapatılmadan lobiden/siteden ayrılınca çalışma süresinin kaydedilmemesi hatası.

### Kesinleşmiş Fotoğraf Paylaşımı Kararları (kullanıcı kararı, 2026-11-29)

- Lobi sohbetinde ve DM'de; amaç öğrencilerin çözemedikleri soruların fotoğraflarıyla yardım istemesi.
- JPG/JPEG, PNG, WebP; mesaj başına en fazla bir fotoğraf; yalnızca fotoğraf veya fotoğraf + metin (500 karakter).
- Orijinal ≤5 MB; sıkıştırılmış ≤500 KB; uzun kenar ≤1600 px; WebP (gerekirse JPEG); EXIF/konum atılır.
- PDF, video, GIF, SVG, ZIP ve diğer türler yok.
- Lobi fotoğrafları lobi mesajlarının saklama süresine uyar (30 gün / lobi kapandıktan 24 saat); DM fotoğrafları mesaj geçmişiyle saklanır.

### Kesinleşmiş DM Kararları (kullanıcı kararı, 2026-11-29)

- Yalnızca karşılıklı kabul edilmiş arkadaşlar mesajlaşabilir; bire bir; anlık iletim; kalıcı geçmiş.
- Okunmamış mesaj sayısı (menü rozeti ve konuşma listesi). Karşı tarafa okundu/görüldü bilgisi gösterilmez.
- Herkese açık çalışma lobisi daveti (yalnızca gönderenin aktif üyesi olduğu açık lobi).
- Kullanıcı engelleme ve kullanıcı/mesaj şikâyeti.
- **Kapsam dışı:** fotoğraf/dosya paylaşımı, grup mesajlaşması, yazıyor göstergesi, okundu bilgisi, mesaj düzenleme, sesli/görüntülü arama, push bildirimleri, kapsamlı yönetici paneli.
- Mesaj geçmişi şimdilik otomatik silinmez; saklama süresi için ayrı karar alınacak.
- StudyCircle'ın amacı sosyal medya değil, birlikte öğrenme ve çalışma motivasyonudur.

**Ürün kararı değişikliği (kullanıcı kararı, 2026-11-28):**

- **Türkiye Çalışma Ormanı haritası iptal edildi.** Geliştirilmeyecek.

### Kesinleşmiş Arkadaşlık ve Profil Kararları (kullanıcı kararı, 2026-11-28)

- Kullanıcı adı ve görünen adı düzenleme (kullanıcı adı benzersiz, küçük harf, a-z / 0-9 / _, 3–30 karakter).
- Hazır avatarlar (doğa temalı, yerel SVG) ve kendi profil fotoğrafını yükleme (Supabase Storage).
- İsteğe bağlı ülke seçimi ve bayrak; ülke gizlenebilir. GPS, IP veya konum izni kullanılmaz.
- En fazla 150 karakterlik kısa biyografi.
- Kullanıcı adıyla arkadaş arama.
- Arkadaşlık isteği gönderme ve kabul etme (ayrıca iptal, ret ve arkadaş silme).
- Lobiden ve sohbetten kullanıcı profiline erişme.
- Arkadaşların çevrim içi durumunu görme (yaklaşık bilgi).
- Arkadaşın bulunduğu herkese açık lobiye katılma. Arkadaşlık davetli lobilere katılım hakkı vermez.

Küçük yaştaki kullanıcılar için gizlilik ilkesi (DESIGN.md §10) geçerlidir: ülke isteğe bağlıdır, kesin konum istenmez, e-posta başka kullanıcılara gösterilmez.

**Gerçek kullanıcılara açılmadan önce yapılmalı (yapılacaklar):** kullanıcı engelleme, şikâyet (profil, mesaj, fotoğraf) ve moderasyon araçları; uygunsuz profil fotoğrafı ve kullanıcı adı denetimi; profiller tablosunun doğrudan okunabilirliğinin yeniden değerlendirilmesi.

**Bakım görevi:** hesap silindiğinde `avatars/<id>/` klasöründeki fotoğrafların Storage API ile temizlenmesi (SQL ile `storage.objects` silinmez). Hesap silme akışı henüz yok.

### Gelecekte Değerlendirilecek Ürün Kararları

- ~~Global lobi keşfi (2026-11-28: lobi oluştururken dil ve isteğe bağlı ülke; dil, ülke, konu filtreleri)~~ → yerine "Kesinleşmiş Ürün Planı (2026-11-29)" → Aşama 2. Lobiye ülke seçilmez; ülke katılımcı profillerinden gelen bir filtredir.
- ~~Sade DM sistemi~~ → kodlandı (2026-11-29; bkz. "Kesinleşmiş DM Kararları").
- DM mesaj saklama süresi; şikâyet inceleme ve moderasyon süreci; lobi sohbetinde engelleme etkisi.

**Lobi sohbetinde bu aşamada yapılmayanlar (kullanıcı kararı):** okunmamış mesaj sayacı, yazıyor göstergesi, okundu bilgisi, mesaj düzenleme/silme, özel mesajlaşma, sesli sohbet, dosya gönderme.

**Kapsam dışı (şimdilik):** rozet ve ödüller. (Ustalık ve günlük seri artık geliştirme sırasında 3. görev; yayınlama 8. görev — aşağıdaki plan.)

### Kesinleşmiş Ürün Planı (kullanıcı kararı, 2026-11-29; gelişmiş profil ve global lobi 2026-11-30'da KODLANDI, SQL henüz uygulanmadı)

**Güncel geliştirme sırası:**

1. Fotoğraf paylaşımı — tamamlandı (`b964d59`).
2. Lobiden veya siteden oturumu kapatmadan ayrılınca çalışma süresinin kaydedilmemesi sorunu — kontrol edildi (2026-12-02): kodda veri kaybı yok, düzeltme gerekmedi (2026-11-30'da ertelenmişti).
3. Gerçek çalışma verilerine dayalı istatistikler, gelişim ve günlük seri — kodlandı (2026-12-02, final geliştirme; SQL ve testler bekliyor). Ustalık/XP/rozet bu aşamada yapılmayacak.
4. Gelişmiş profil sistemi (Aşama 1) — kodlandı, inceleme/test bekliyor (2026-11-30).
5. Global lobi arama ve filtreleme sistemi (Aşama 2) — kodlandı, inceleme/test bekliyor (2026-11-30).
6. Nihai arayüz tasarımı.
7. Güvenlik, moderasyon, fiziksel Storage temizliği ve performans optimizasyonu.
8. Yayınlama ve canlı site testleri — tamamlandı (2026-12-03; Vercel, canlı testler 10/10).
9. Hackathon sunumu ve tanıtım videosu — teslim reposu ve README hazır (2026-12-03).

**Amaç:** uluslararası akran öğrenimi; üniversiteler arası akademik dayanışma; farklı dillerde öğrenme; öğrenciler ve öğretmenler arasında bilgi paylaşımı; öğrenciler ile profesyoneller arasında etkileşim; birlikte çalışma motivasyonu; kullanıcının kendisine uygun çalışma ortamını bulabilmesi.

#### Aşama 1 — Gelişmiş profil sistemi (global lobi filtrelemeden ÖNCE)

- **Korunan mevcut alanlar:** kullanıcı adı, görünen ad, hazır avatarlar, profil fotoğrafı, biyografi, ülke ve bayrak.
- **Akademik ve mesleki roller:** en fazla üç rol, birden fazla aynı anda seçilebilir. Seçenekler: Öğrenci, Öğretmen, Akademisyen, Araştırmacı, Girişimci, Çalışan, CEO / Kurucu, Freelancer, Mezun, Diğer. İkon + küçük etiketle gösterilir. Kullanıcı beyanıdır: doğrulanmış unvan olarak gösterilmez, yönetim yetkisi veya ayrıcalık vermez.
- **Akademik bilgiler:** üniversite, bölüm, eğitim seviyesi, sınıf / eğitim dönemi.
  - Eğitim seviyeleri: Ortaokul, Lise, Ön lisans, Lisans, Yüksek lisans, Doktora, Mezun, Diğer.
  - Seviyeye bağlı sınıf seçenekleri: Ortaokul 5–8. sınıf; Lise Hazırlık ve 9–12. sınıf; Ön lisans Hazırlık ve 1–2. sınıf; Lisans Hazırlık ve 1–6. sınıf; Yüksek lisans ders dönemi / tez dönemi; Doktora ders dönemi / yeterlilik dönemi / tez dönemi; Mezun için sınıf alanı gösterilmez. (Diğer için seçenekler geliştirmede belirlenecek.)
  - Uluslararası eğitim sistemleri için esneklik sağlanır. Seviye değişince geçersiz kalan sınıf seçimi temizlenir. Öğrenci olmayanlar eğitim bilgilerini boş bırakabilir.
- **Mesleki bilgiler:** şirket, uzmanlık alanı. Üniversite ve şirket bağımsızdır (aynı anda öğrenci ve çalışan olunabilir). Kurum adlarının farklı yazımlarından doğan filtreleme sorunları mümkün olduğunca önlenir. Kurum bilgileri kullanıcı beyanıdır; üyelik doğrulanmış gibi gösterilmez.
- **Diller:** birden fazla dil seçilebilir; ülke ve dil bağımsızdır.
- **Profil ekranları (düzenleme ve görüntüleme) bölümleri:** Temel profil bilgileri; Akademik ve mesleki roller; Kişisel bilgiler ve diller; Eğitim bilgileri; Mesleki bilgiler; Hakkımda. Yeni alanlar arkadaş profillerinde, lobi katılımcı profillerinde ve sohbetten açılan ortak profil penceresinde tutarlı gösterilir; boş alanlar başkalarının profilinde yer kaplamaz.
- **Gizlilik:**
  - Yeni bilgilerin tamamı isteğe bağlı; kullanıcı düzenleyebilir, kaldırabilir ve paylaşımını kontrol edebilir.
  - Gizlenen bilgiler yalnızca arayüzde saklanmaz; yetkisiz kullanıcılara API üzerinden de gönderilmez. Lobi dağılımlarında ve filtre sonuçlarında kullanılmaz.
  - E-posta, gerçek konum, GPS, IP adresi ve benzeri özel bilgiler paylaşılmaz.
  - Reşit olmayan kullanıcıların okul, sınıf ve kurum bilgilerinden kimliklerinin tespit edilmesini engelleyecek kurallar oluşturulur; küçük katılımcı gruplarındaki dağılımların kişisel bilgileri dolaylı olarak açığa çıkarabileceği dikkate alınır. Bu kurallar kesinleşmeden reşit olmayanların ayrıntılı bilgileri genel lobi aramasına açılmaz.
  - **Not:** `profiles` tablosu şu an giriş yapmış herkese doğrudan okunabilir (2026-11-28 kararı). Gizlenebilir alanlar bu tabloya eklenirse gizlilik sağlanamaz; geliştirmede gizlenebilir alanlar için ayrı erişim kuralı/RPC planlanmalıdır. Yaş bilgisi şu an toplanmıyor; reşit olmama kuralının nasıl uygulanacağı geliştirmede kararlaştırılacak.

#### Aşama 2 — Global lobi sistemi (gelişmiş profil tamamlanıp test edildikten sonra)

- **Lobi oluşturma:** mevcut alanlar korunur (ad, konu, açıklama, kapasite, herkese açık / özel, davet kodu). Yeni: **lobinin çalışma dili** (oluştururken seçilir; katılımcıların ülke ve profil dillerinden bağımsız).
- **Arama kutusu:** lobi adı, çalışma konusu, paylaşılan üniversite adları, paylaşılan şirket adları.
- **Filtreler:** çalışma dili, katılımcı ülkesi, katılımcı üniversitesi, katılımcı şirketi, akademik / mesleki rol, eğitim seviyesi, sınıf / eğitim dönemi, ders / çalışma konusu, boş kapasite. Birden fazla filtre birlikte; "Filtreleri temizle"; bulunan lobi sayısı; anlaşılır boş durum; üniversite ve şirket gibi uzun listeler aranabilir. Örnek: İngilizce + Almanya + Öğretmen + Yazılım.
- **Eşleşme kuralı:** farklı katılımcı filtrelerinin aynı kişide mi lobi genelinde mi eşleşeceği açıkça tanımlanacak; **varsayılan: lobi genelindeki dağılımlar** (ör. lobide Almanya'dan biri ve bir öğretmen varsa eşleşir; ikisinin aynı kişi olması gerekmez).
- **Lobi kartı (katılmadan görülür):** ad, konu, çalışma dili, katılımcı sayısı / kapasite; katılımcıların ülke, üniversite, şirket ve rol dağılımı; paylaşımına izin verilen eğitim seviyesi ve sınıf dağılımı; "Lobiye Katıl". Kullanıcının verdiği örnek kart ("Girişimcilik ve Teknoloji Ormanı") yalnızca tasarım örneğidir; gerçek uygulamada sahte katılımcı, kurum veya istatistik kullanılmaz.
- **Dağılım gösterimi:** ülkeler bayrakla, üniversiteler akademik ikonla, şirketler kurum ikonuyla, roller kendi ikonlarıyla; kişi sayısına göre büyükten küçüğe; uzun listelerde ilk birkaçı + "daha fazlasını göster"; bilgisi olmayan bölüm gösterilmez; kart gereksiz büyümez. Bir kişi birden fazla rol seçebildiği için rol toplamı katılımcı sayısını aşabilir.
- **Dinamik dağılımlar:** mevcut katılımcıların GÜNCEL profil bilgilerinden; katılma, ayrılma, üyelik zaman aşımı, profil güncelleme ve bilgi gizleme durumlarında uygun yenileme mekanizmasıyla güncellenir. Filtreler yalnızca kurucunun bilgilerine göre çalışmaz. Özel lobiler genel arama ve filtre sonuçlarına dahil edilmez.

#### Aşama 3 — Teknik mimari ve performans ilkeleri

- Mevcut React, Vite ve Supabase altyapısı korunur. Mevcut profil sistemi genişletilir; ikinci bağımsız profil sistemi yok.
- Profil bilgileri lobi tablolarına gereksiz kopyalanmaz; dağılımlar sunucuda güncel katılımcı profillerinden hesaplanır.
- Lobi başına ayrı sorgu (N+1) yok; mevcut `list_public_rooms` RPC'sinin toplu dağılımlarla genişletilmesi değerlendirilecek. Arama/filtre indeksleri değerlendirilecek.
- Gereksiz polling, heartbeat veya Realtime kanalı yok. Paylaşılmayan bilgiler RPC ve Storage erişimlerinde korunur; istemcinin bildirdiği kimlik veya yetkiye güvenilmez.
- Arkadaşlık, profil fotoğrafı, DM, sohbet, fotoğraf paylaşımı ve çalışma oturumları bozulmaz; ücretsiz plan kaynakları verimli kullanılır.
- Kesin şema, indeksler, RPC'ler ve güvenlik politikaları geliştirme aşamasında ayrıca planlanacak.

#### Aşama 4 — Tasarım

Sage & Wood korunur: orman teması, koyu yeşil ve krem tonları, sade modern kartlar, anlaşılır ikonlar, mobil uyumluluk, kolay filtreler, küçük profil etiketleri, düzenli bilgi hiyerarşisi. Nihai görsel iyileştirmeler ayrı arayüz aşamasında (geliştirme sırasında 6. görev). Ayrıntılar: DESIGN.md §16.

### Kesinleşmiş Lobi Kararları (kullanıcı kararı, 2026-11-28)

- Herkese açık ve davetli özel lobiler oluşturulabilir.
- Lobi kapasitesini kurucu belirler: en az 2, en fazla 20 kişi.
- Her kullanıcının kendi çalışma sayacı vardır.
- Kullanıcı istediği zaman çalışmaya başlayabilir ve molaya geçebilir.
- Aynı anda yalnızca bir aktif lobide bulunulabilir.
- Kullanıcıların çalışma durumları gerçek zamanlı gösterilir.
- Çalışma ve mola geçmişi kalıcı olarak saklanır.

Ayrıntılar: DESIGN.md §7.1.

### İleride Değerlendirilebilecek Fikirler (karar verilmedi)

- 2D sanal çalışma odaları
- Dinamik avatarlar
- Gerçek zamanlı kullanıcı takibi
- Odaklanma sayacı (çalışma sayacıyla ilişkisi henüz netleşmedi)
- Lobi sohbetinde PDF paylaşımı (kullanıcı notu, 2026-11-28; fotoğraf paylaşımı 2026-11-29'da kodlandı)
- Sohbet fotoğrafları için içerik moderasyonu ve fiziksel Storage temizliği (Edge Function)

## Sayfalar

Menü öğeleri `DESIGN.md` ve onaylı referans görselden alınmıştır.

| Sayfa | Durum |
| --- | --- |
| Giriş / Kayıt | Uygulandı (`src/features/auth/AuthPage.jsx`). Oturum yoksa açılan tek ekran |
| Ana Sayfa | Uygulandı (`src/pages/HomePage.jsx`). Selamlama, mesaj kartı, Bugünkü Odak, gerçek lobi kartı, hızlı işlemler, haftalık gelişim (demo), çalışma serisi (demo), arkadaş özeti (demo). |
| Çalışma Odaları | Uygulandı (`src/pages/RoomsPage.jsx`): lobide değilken lobi listesi, lobi oluşturma ve davet koduyla katılma; lobideyken canlı lobi ekranı (`src/features/rooms/RoomView.jsx`). Geçici işlevsel tasarım (DESIGN.md §15.2) |
| Hedefler | Önizleme ekranı |
| Gelişim | Önizleme ekranı |
| Takvim | Önizleme ekranı |
| Arkadaşlar | Uygulandı (`src/pages/FriendsPage.jsx`): arkadaş listesi ve durumları, kullanıcı araması, gelen/giden istekler, arkadaşın açık lobisine katılma |
| Mesajlar | Uygulandı (`src/pages/MessagesPage.jsx`): konuşma listesi, bire bir konuşma, lobi daveti, engelleme ve şikâyet. Menüde okunmamış rozeti |
| Profilim | Uygulandı (`src/pages/ProfilePage.jsx`, profil menüsünden): profil bilgileri, avatar ve fotoğraf. Başka kullanıcıların profili: `src/features/profile/ProfileDialog.jsx` |

Önceki geçici karşılama ekranı ("Çalışmaya Başla") kaldırıldı; yerini ana sayfa aldı.

## Tasarım ve Teknik Kararlar

| Tarih | Karar |
| --- | --- |
| 2026-11-28 | Proje React + Vite + JavaScript ile başlatıldı; TypeScript kullanılmıyor. |
| 2026-11-28 | Stil için düz CSS kullanılıyor; renkler ve diğer token'lar `src/styles/tokens.css` içinde CSS değişkenleri olarak tanımlı. |
| 2026-11-28 | Vite şablon içeriği, görselleri ve favicon kaldırıldı. Favicon yerine `index.html` içinde boş ikon (`data:,`) kullanılıyor; amaç tarayıcının 404 hatası vermesini önlemek. |
| 2026-11-28 | Sabit genişlikli `#root` düzeni kaldırıldı; responsive temel (max-width, `clamp()`, en az 320px) kuruldu. |
| 2026-11-28 | Sayfa dili `tr`, başlık `StudyCircle` olarak ayarlandı. |
| 2026-11-28 | Tasarım kaynağı olarak `DESIGN.md` ve `docs/design/dashboard-reference.png` benimsendi. |
| 2026-11-28 | Görünüm geçişi router kütüphanesi olmadan React state ile yapılıyor; yeni paket yüklenmedi. Geçici prototip kararı. |
| 2026-11-28 | Demo veriler arayüzden ayrıldı (`src/lib/demoData.js`); ileride gerçek veri kaynağı bu katmana bağlanacak. |
| 2026-11-28 | Onaylı illüstrasyon olmadığı için özgün, basit SVG yer tutucular ve özgün ikon seti kullanıldı. |
| 2026-11-28 | Demo veriler arayüzde "Demo" etiketiyle işaretleniyor. Referanstaki "Canlı" etiketi, seviye bilgisi ve yüzde artışı eklenmedi. |
| 2026-11-28 | Supabase seçildi ve `@supabase/supabase-js` kuruldu. Frontend yalnızca publishable anahtar kullanır; bağlantı bilgileri `.env.local` içinde tutulur ve git'e yüklenmez. Bilgiler eksikse uygulama çökmez. |
| 2026-11-28 | Hesap sistemi Supabase Auth (e-posta + şifre) ile kuruldu. Oturum `AuthProvider` + `useAuth` ile yönetiliyor; yeni paket yüklenmedi. |
| 2026-11-28 | **Geçici karar (hackathon prototipi):** E-posta doğrulaması zorunlu değil; kullanıcı kayıttan sonra doğrudan ana sayfaya yönlendirilir. Mimari doğrulamaya hazır: yalnızca e-postası onaylı kullanıcı giriş yapmış sayılır (`isVerifiedUser`); doğrulama Supabase panelinden açılırsa kayıt sonrası "e-postanı kontrol et" bilgisi gösterilir ve onaysız giriş reddedilir. Kod değişikliği gerekmez. |
| 2026-11-28 | Görünen ad `user_metadata.display_name` içinde tutuluyor; kullanıcı tarafından değiştirilebildiği için yalnızca görüntüleme amaçlı, yetkilendirmede kullanılmaz. İleride `profiles` tablosuna taşınabilir. |
| 2026-11-28 | Kullanıcı değişince geçici veriler (hedefler, arama, açık bölüm) sıfırlanır (uygulama kabuğu `key={user.id}`). Gerçek kullanıcıya demo hedef ve demo kullanıcı adı gösterilmez. |
| 2026-11-28 | Veritabanı şeması SQL migration dosyalarıyla yönetiliyor (`supabase/migrations/`). Migration'lar Claude tarafından çalıştırılmaz; kullanıcı Supabase SQL Editor'da uygular. Supabase CLI kullanılmıyor. |
| 2026-11-28 | Profil otomatik oluşturma veritabanı trigger'ı ile yapılır (`on_auth_user_created`); frontend profil oluşturmaz. Kullanıcı adı görünen addan türetilir, e-postadan türetilmez. |
| 2026-11-28 | `profiles` tablosu tüm giriş yapmış kullanıcılara okunabilir (ileride kullanıcı arama ve arkadaş ekleme için); bu yüzden tabloya hassas bilgi eklenmemeli. |
| 2026-11-28 | Hedef işlemleri iyimser güncelleme olmadan yapılır: arayüz yalnızca sunucu onayından sonra değişir. |
| 2026-11-28 | Bugünkü Odak yalnızca kullanıcının yerel tarihine ait (`goal_date`) hedefleri gösterir; tarih istemcide hesaplanıp gönderilir. Geçici karar. |
| 2026-11-28 | Bugünkü Odak kartı masaüstünde sabit yükseklikte; hedef listesi kendi içinde kayar (DESIGN.md §15.1). |
| 2026-11-28 | Lobi kararları kesinleşti (DESIGN.md §7.1): açık/davetli lobiler, kapasite 2–20, kişisel sayaç, serbest mola, tek aktif lobi, gerçek zamanlı durum, kalıcı geçmiş. |
| 2026-11-28 | Lobi ve oturum tablolarına istemci yalnızca okuma yapabilir. Tüm yazma işlemleri `security definer` RPC fonksiyonlarıyla yapılır: kurucu ataması, kapasite, davet kodu ve tek aktif lobi kuralı sunucuda uygulanır. |
| 2026-11-28 | Tek aktif lobi ve tek aktif oturum kuralları veritabanında benzersiz kısmi indekslerle güvenceye alınır. Eşzamanlı katılımlarda kapasite, lobi satırı kilitlenerek (`FOR UPDATE`) korunur. |
| 2026-11-28 | Çalışma süreleri yalnızca sunucu zaman damgalarından (`now()`) hesaplanır. İstemci süre göndermez; ekrandaki sayaç sunucu zamanı ve saat farkı düzeltmesiyle hesaplanır. Veritabanına her saniye yazılmaz; yalnızca durum değişikliklerinde ve 30 sn'lik bağlantı sinyalinde yazılır. |
| 2026-11-28 | Bağlantı kopması: 150 sn sinyal gelmezse çalışma oturumu son sinyal anında "interrupted" olarak kapatılır (süre sonsuza kadar artmaz). 10 dk sinyal gelmezse lobi üyeliği sonlandırılır (kapasite boşalır). Bu süreler, 30 sn heartbeat ve son üye ayrılınca lobinin kapanması kullanıcı tarafından prototip için kabul edildi. |
| 2026-11-28 | Temizlik iki yoldan yapılır: (1) ilgili RPC çağrıları sırasında, (2) `pg_cron` ile dakikada bir (`private.cleanup_stale_all`). Böylece lobide kimse işlem yapmasa da kopmuş oturumlar en geç ~150 sn + 1 dk içinde kapanır. |
| 2026-11-28 | Eşzamanlılık: kullanıcının durumunu değiştiren her RPC önce o kullanıcının advisory lock'unu alır (aynı kullanıcının sekmeleri sırayla işlenir). Kilit sırası: kullanıcı → lobi satırı → oturum satırı. Başkası adına temizlik hiçbir kilidi beklemez (try-lock, `SKIP LOCKED`) ve kilit alındıktan sonra durumu güncel verilerle yeniden kontrol eder. |
| 2026-11-28 | Kopmuş kullanıcı lobiden ayrılırken veya bir durum değişikliği yaparken önce kopmuş oturumu son sinyal anında kapatılır; bağlantısız geçen süre (150 sn'yi aşan) çalışmaya eklenmez. 150 sn altındaki kısa kesintiler bağlı sayılır. |
| 2026-11-28 | RLS: kullanıcı kendi lobi/oturum geçmişinin tamamını görür; başkalarının yalnızca aynı lobideki aktif üyeliklerini ve aktif oturumlarını görür. Günlük toplamlar yalnızca `get_room_state` ile gelir. |
| 2026-11-28 | Lobi, son üye ayrılınca kapanır (`closed_at`); silinmez. Kapanmış lobiye katılınamaz. |
| 2026-11-28 | Davet kodları Data API'ye açık olmayan `private` şemada tutulur; yalnızca lobinin aktif üyeleri RPC ile görebilir. Kod 12 onaltılık karakterdir (48 bit rastgelelik). |
| 2026-11-28 | Gerçek zamanlı güncellemeler: her lobi için `room:<id>` özel Realtime kanalı. Veritabanı trigger'ı (`realtime.send`) üyelik/oturum değişince yalnızca lobi kimliği içeren "room_changed" sinyali gönderir; istemci güncel durumu `get_room_state` ile okur. Presence ve `postgres_changes` kullanılmaz; çevrim içi bilgisi sunucudaki son bağlantı sinyalinden hesaplanır (100 sn). Realtime ve presence hiçbir zaman süre kaynağı değildir. Canlı bağlantı kurulamazsa veriler 30 sn'de bir yenilenir. |
| 2026-11-28 | Katılımcı kartında bağlantı durumu önceliklidir: son sinyali 100 sn'den eski olan katılımcı, oturumu zaman aşımıyla kapanmış ("Hazırlanıyor") olsa bile "Bağlantı yok" gösterilir (kullanıcının manuel testinde bulunan sorun). |
| 2026-11-28 | Realtime yetki önbelleği: kanal yetkisi bağlantı süresince önbellekte kalabilir; lobiden ayrılan ve kanalı kapatmayan bir istemci bir süre daha "room_changed" sinyali alabilir. Sinyal yalnızca lobi kimliği taşıdığı ve lobi verileri aktif üyelik gerektiren RPC'lerle okunduğu için kabul edildi. Uygulama ayrılınca kanalı hemen kapatır. İstemciler kanala mesaj gönderemez. |
| 2026-11-28 | Çalışma geçmişi `study_intervals` tablosunda UTC başlangıç/bitiş olarak saklanır; günlük toplam, istemcinin gönderdiği yerel gün başlangıcına göre sunucuda hesaplanır. İleride seri, haftalık grafik ve ustalık hesapları bu tablodan yapılacak. |
| 2026-11-28 | Lobi sohbeti veri modeli: `public.room_messages` (id, room_id, user_id, body ≤ 500, created_at). RLS açık, politika ve tablo izni yok; okuma/yazma yalnızca `get_room_messages` ve `send_room_message` RPC'leriyle (security definer, `auth.uid()`, aktif üyelik kontrolü). Üyelik kontrolü mevcut `room_members_one_active_room` indeksini kullanır; sohbet RPC'leri heartbeat veya oturum yazmaz. |
| 2026-11-28 | Sohbet eşzamanlılığı: `send_room_message` lobi RPC kalıbını izler (`lock_user` → `expire_user_if_stale` → üyelik kontrolü); böylece `leave_room` ile sırayla çalışır ve spam kontrolü paralel isteklerle aşılamaz. INSERT'ten önce lobi başına transaction kilidi (advisory lock 7303) alınır: aynı lobide mesaj numaraları commit sırasıyla atanır, okuyan istemci küçük numaralı geç commit edilmiş mesajı atlamaz. Kilit sırası: kullanıcı (7301) → lobi sohbeti (7303) → rooms satırı. |
| 2026-11-28 | Sohbet gerçek zamanlılığı: yeni mesajda mevcut `room:<id>` özel kanalına "chat_message" sinyali gönderilir (yalnızca lobi kimliği ve mesaj numarası; içerik yok). Yeni kanal, abonelik veya Realtime politikası eklenmedi. İstemci ilk açılışta son 50 mesajı, sonra yalnızca sunucudan aldığı son numaradan sonrakileri çeker; kendi gönderdiği mesaj bu numarayı ilerletmez. Panel kapalıyken sorgu yapılmaz. Kaçırılan sinyaller için ayrı zamanlayıcı yoktur: mevcut 30 sn'lik `heartbeat` yanıtı lobinin son mesaj numarasını içerir, istemci yalnızca eksik varsa sorgu yapar. |
| 2026-11-28 | Sohbet geçmişi lobinin tüm aktif üyelerine açıktır: lobiye sonradan katılan kişi son 50 mesajı görür. (Geri alınabilir prototip kararı; yalnızca katıldıktan sonraki mesajları göstermek istenirse `get_room_messages` içinde `joined_at` filtresi eklenir.) |
| 2026-11-28 | Basit spam engeli (sunucuda): kullanıcı başına 10 sn'de en fazla 5 mesaj; aynı metin 60 sn içinde art arda gönderilemez. Kontroller kullanıcı kilidi (7301) altında yapılır. Metin sunucuda temizlenir (kontrol karakterleri, fazla boş satırlar, baş/son boşluk). |
| 2026-11-28 | Sohbet saklama süresi: 30 günden eski mesajlar ve 24 saatten uzun süredir kapalı lobilerin mesajları günde bir (`pg_cron`, 03:17 UTC) silinir. Temizlik yalnızca `room_messages` tablosunu siler. |
| 2026-11-28 | Mesajlar düz metin olarak gösterilir (React metin düğümü, `white-space: pre-wrap`); HTML/Markdown yorumlanmaz. Gönderilen mesaj sunucu onayından sonra listeye eklenir (iyimser güncelleme yok). |
| 2026-11-28 | Profil özelleştirme mevcut `profiles` tablosunu genişletir (yeni tablo yok). Yeni alanlar isteğe bağlıdır; migration uygulanmadan önce de uygulama temel alanlarla çalışır. Profil yalnızca RPC'lerle güncellenir; doğrudan UPDATE izni kaldırıldı (önceki "ad alanları güncellenebilir" izninin yerine geçer). Kullanıcı adı çakışması `username_taken` ile anlaşılır mesaja çevrilir. |
| 2026-11-28 | Avatar önceliği: profil fotoğrafı → hazır avatar → baş harfler. Fotoğraf ve hazır avatar aynı anda seçili olamaz (veritabanı kısıtı). 10 hazır avatar yerel SVG'dir (`PresetAvatar.jsx`), yalnızca anahtarı saklanır; Storage kullanılmaz. |
| 2026-11-28 | Profil fotoğrafı: özel `avatars` bucket'ı; dosya yolu `<kullanıcı-id>/<rastgele-uuid>.webp|jpg`, veritabanında yalnızca yol. İstemci fotoğrafı kare kırpar, en fazla 512x512'ye küçültür, WebP (yoksa JPEG) olarak ~200 KB altına sıkıştırır; orijinal 5 MB sınırı istemcide, 1 MB sınırı ve MIME türü Storage'da. Yükleme sırası: kullanılmayan eski dosyaları temizle → yükle → `set_my_avatar_photo` (dosyanın gerçekten var olduğunu ve kendi klasöründe olduğunu kontrol eder) → eski dosyayı sil. Bağlama hatası alınırsa profil yeniden okunur; yeni yol bağlıysa başarılı sayılır, değilse yeni dosya silinir. Profilde kullanılan dosya Storage politikasıyla silinemez. Klasör başına en fazla 3 dosya; sayım kullanıcı başına kilit (7305) altında yapılır ama Storage iç işleyişi doğrulanmadığı için kota "en iyi çaba"dır. Storage nesneleri SQL ile silinmez. Fotoğrafı yalnızca bir profilde kullanılıyorsa giriş yapmış kullanıcılar görebilir. |
| 2026-11-28 | Profil doğrulaması: ülke kodu resmî ISO 3166-1 alpha-2 listesiyle (249 kod; `private.iso_country_codes()`, istemcide `src/lib/countries.js`, iki liste aynı). Görünen ad profil düzenlemede kayıt formuyla aynı 2–40 karakter; kullanıcı adı kuralı önceki kısıtla aynı. `authenticated` rolünün `profiles` üzerinde UPDATE/INSERT/DELETE izni yok. |
| 2026-11-28 | Profil okuma: mevcut SELECT politikası giriş yapmış herkesin `profiles` tablosunu (yeni kolonlar dahil) Data API ile doğrudan okumasına izin verir; `search_users`'daki 20 sonuç sınırı yalnızca o RPC içindir. E-posta tabloda yok. Prototip için kabul edildi. |
| 2026-11-28 | İmzalı URL'ler istemcide önbelleğe alınır (1 saat, toplu `createSignedUrls`; süre isteğin gönderildiği andan sayılır, süresi dolan URL kullanılmaz, son 5 dk'da arka planda yenilenir); her render'da yeni URL üretilmez. Dosya adı her yüklemede değiştiği için içerik değişmez ve uzun süre önbelleğe alınabilir. Lobi ve sohbetteki avatarlar ve sohbet gönderen adları mevcut RPC'ler değiştirilmeden, profil önbelleğinden alınır: toplu `profiles` sorgusu, 2 dk TTL; ekranda gösterilen kimlikler tek global zamanlayıcıyla (yalnızca sekme görünürken, 60 sn'de bir kontrol) otomatik yenilenir, sekmeye dönünce hemen kontrol edilir. Değişiklikler F5 gerekmeden en geç ~3 dk içinde görünür (2026-11-29). |
| 2026-11-28 | Arkadaşlık veri modeli: tek `friendships` tablosu, çift başına tek satır (`user_low`/`user_high` benzersiz indeksi). Ret, iptal ve silme satırı siler. Tüm işlemler security definer RPC'lerle; tablo istemciye kapalı. Çift başına advisory lock (7304): karşılıklı ve eşzamanlı isteklerde ikinci istek karşı tarafınkini kabul eder, mükerrer kayıt oluşmaz. İstek gönderme önce gönderen kilidini (7306) alır; sayım ve hız sınırı bu kilit altında (10 dk'da 10 istek, en fazla 50 bekleyen giden istek). Kilit sırası: gönderen → çift; diğer işlemler yalnızca çift kilidini alır. |
| 2026-11-28 | Yaklaşık çevrim içi durumu: lobideyken mevcut 30 sn heartbeat; lobi dışındayken sekme görünürken 2 dk'da bir `ping_presence` (sunucu en fazla dakikada bir yazar). Durum: aktif oturum ve taze heartbeat (150 sn) → Çalışıyor/Molada; son 5 dk'da sinyal → Çevrim içi; aksi hâlde Çevrim dışı. Arkadaşlara yalnızca etiket gösterilir; son görülme zamanı ve çalışma geçmişi açılmaz. Durum ve lobi bilgisi yalnızca arkadaşlara. Bilinçli çıkışta `clear_presence`. |
| 2026-11-28 | Arkadaş durumları tek toplu sorguyla (`get_friends_overview`) alınır: Arkadaşlar sayfası veya ana sayfa açıkken ve sekme görünürken 60 sn'de bir (2026-11-29'dan itibaren ana sayfa kartı da); sekmeye dönünce son yüklemeden ≥30 sn geçtiyse hemen. Arkadaş başına kanal veya sorgu yoktur. Kullanıcı araması: en az 2 karakter, 350 ms bekleme, en fazla 20 sonuç, kullanıcı adı önek araması (`text_pattern_ops` indeksi). |
| 2026-11-28 | Arkadaşın lobisi yalnızca herkese açık ve açık lobiyse ve lobi heartbeat'i 150 sn içindeyse gösterilir (ad, konu, doluluk; bağlantısı kopmuş arkadaş için "Katıl" yok); katılma mevcut `join_public_room` ile yapılır (tek aktif lobi ve kapasite kuralları korunur). Davetli lobilerin varlığı, adı ve davet kodu arkadaşlara gösterilmez. |
| 2026-11-28 | Profil penceresi tek yerde (uygulama kabuğu) çizilir; herhangi bir ekrandan `useProfileViewer().openProfile(userId)` ile açılır. Native `<dialog>` kullanılır (odak yönetimi ve Escape tarayıcıdan). |
| 2026-11-28 | Ülke adları tarayıcının `Intl.DisplayNames` özelliğiyle Türkçe üretilir; bayrak emojisi desteklenmiyorsa (Windows'ta yaygın) ülke kodu rozeti gösterilir. |
| 2026-11-29 | DM veri modeli: `dm_conversations` (çift başına tek satır, `user_low < user_high` + benzersiz indeks; okuma konumu kullanıcı başına bir kolon, yalnızca artar — mesaj başına okundu tablosu yok), `dm_messages` (`text` 1–500 veya sunucunun ürettiği `room_invite`), `user_blocks`, `private.reports`. Lobi sohbetinden (`room_messages`) ayrı. Tablolar istemciye kapalı; erişim yalnızca RPC; konuşma (ben, karşı taraf) çiftinden bulunur. |
| 2026-11-29 | DM eşzamanlılığı: mesaj/davet gönderme, engelleme, engeli kaldırma ve arkadaşlıktan çıkarma mevcut arkadaşlık çift kilidini (7304) alır; arkadaşlık ve engel kilit altında yeniden kontrol edilir. Aynı kilit konuşmada mesaj numarası ile commit sırasını eşitler. Gönderen spam kilidi 7307, şikâyet kilidi 7308. Sıra: gönderen → çift. Spam ve metin temizliği lobi sohbetiyle aynı kurallar. |
| 2026-11-29 | DM Realtime: kullanıcı başına tek özel kanal `user:<id>` (yalnızca sahibi dinler; istemci yazamaz). Trigger iki katılımcıya içeriksiz `dm_message` sinyali, okundu işareti kendi kanalına `dm_read` gönderir. İstemci mesajları RPC ile çeker. Kurtarma: görünür sekmede 2 dk'da bir tek özet sorgusu, sekmeye dönüş ve kanal yeniden bağlanması. Konuşma başına kanal veya zamanlayıcı yok. Uygulama kabuğunda tek `useDirectMessages`. |
| 2026-11-29 | Lobi daveti: lobi istemciden alınmaz; gönderenin aktif üyesi olduğu herkese açık ve açık lobi sunucuda bulunur. Davet kartı yalnızca `room_invite` mesajlarında çizilir (düz metin kart olmaz). Katılma mevcut `join_public_room` ile; özel lobi ve davet kodu paylaşılmaz. |
| 2026-11-29 | Engelleme: arkadaşlığı ve bekleyen istekleri siler; engel varken iki taraf birbirine istek ve mesaj gönderemez (sunucuda; hata kodu kimin engellediğini açığa çıkarmaz). Engel kaldırılınca arkadaşlık geri gelmez. Eski konuşma salt okunur kalır. Lobi sohbeti ve lobi katılımı engellemeden etkilenmez (desteklenmiyor). |
| 2026-11-29 | Şikâyet: profil veya kendine gelen DM mesajı; neden + isteğe bağlı 300 karakter açıklama; kanıt (profil ve mesaj kopyası) `private.reports` içinde; kimseye açık değil. 24 saatte 10 şikâyet, aynı hedef/mesaj için 24 saatte bir. Kayıt alınması moderasyon yapıldığı anlamına gelmez; inceleme süreci gerçek kullanıcılardan önce kurulmalı. |
| 2026-11-29 | Sohbet fotoğrafı veri modeli: tek `chat_images` tablosu (yalnızca Storage yolu ve metadata; binary/Base64 yok), mesaj tablolarında `has_image` bayrağı. Fotoğraf-mesaj bağı `chat_images.room_message_id` / `dm_message_id` (benzersiz). Mevcut metin RPC'leri değişmedi; okuma fonksiyonları `create or replace` ile `image` alanı kazandı. |
| 2026-11-29 | Fotoğraf akışı: sunucu yükleme hakkı verir ve dosya yolunu kendisi üretir (`room/<lobi>/<kullanıcı>/<uuid>` veya `dm/<küçük>_<büyük>/<kullanıcı>/<uuid>`); istemci yalnızca o yola yükleyebilir; gönderim RPC'si kaydı kilitleyip sahip, kapsam, sohbet, tek kullanım, 1 saat sınırı ve Storage'daki dosyanın varlığı/boyutu/MIME'ını doğrular. İstemcinin gönderdiği yol veya kimliğe güvenilmez. |
| 2026-11-29 | Fotoğraf erişimi: özel `chat-images` bucket'ı, public URL yok, istemcide 10 dk imzalı URL (ekrana yaklaşınca istenir, ortak `signedUrlCache` ile önbellek). Lobi fotoğrafı yalnızca aktif üyelere, DM fotoğrafı yalnızca iki katılımcıya. Bağlanmış dosya Storage'dan silinemez (yanıtı kaybolan başarılı gönderim korunur). İmzalı URL süresi boyunca bağlantıya sahip herkes görseli açabilir (kabul edildi, belgelendi). |
| 2026-11-29 | Fotoğraf kilit sırası: yükleme hakkı 7309 (yalnızca sayım); lobi fotoğrafı 7301 → 7303 → `chat_images` satırı; DM fotoğrafı 7307 → 7304 → `chat_images` satırı. Spam: mevcut mesaj sınırları + 10 dk'da 10 yükleme, en fazla 5 bekleyen yükleme; başarısız gönderim aynı yüklemeyle tekrar denenir. |
| 2026-11-29 | Fotoğraf temizliği: veritabanında günlük işaretleme (`expired_at`; erişim hemen kapanır). İptal: önce sunucuda `cancel_chat_images` (gönderimle aynı satır kilidi; bağlanmış kayıt iptal edilmez; kayıt SİLİNMEZ, hız sınırında sayılmaya devam eder), sonra istemci yalnızca iptal edilmiş ve bağlanmamış dosyayı Storage API ile siler (silme politikası bunu şart koşar). İptal edilen kayıt gönderilemez ve ona yüklenemez. Storage nesneleri SQL ile silinmez; süresi dolmuş/iptal edilmiş dosyaların fiziksel silinmesi için sunucu işi (Edge Function) gerekiyor — yapılmadı (2026-11-30 yapılacaklar). Gelecekteki temizlik `retained_for_report` dosyalarını ve `private.reports` kanıtlarındaki yolları korumalı. Hesap/lobi silinirse kayıtlar cascade ile gider ve Storage'da sahipsiz dosya kalabilir. |
| 2026-11-29 | Çıkışta: DM ve lobi kanalları, zamanlayıcılar ve dinleyiciler hook temizliğinde kapanır; profil ve imzalı URL önbellekleri uygulama kabuğu kapanınca temizlenir. |
| 2026-11-30 | Gelişmiş profil veri modeli: gizlenebilir bilgiler `public.profiles`'a EKLENMEDİ (tablo giriş yapmış herkese doğrudan okunabilir). Ayrı `private.profile_details` tablosu (kullanıcı başına bir satır, `profiles(id)`'ye bağlı; ikinci profil sistemi değil): roller (≤ 3), eğitim seviyesi, sınıf/dönem, bölüm, üniversite/okul, şirket, uzmanlık, diller (≤ 10) ve bölüm başına görünürlük. Data API'ye kapalı (RLS açık, API rollerine izin yok); okuma/yazma yalnızca `get_my_profile_details`, `update_my_profile_details` ve genişletilmiş `get_user_profile` (`details`) ile. Biyografi ve ülke `profiles`'ta kalır (zaten herkese açık). |
| 2026-11-30 | Profil görünürlüğü: bölüm başına `only_me` (varsayılan) / `friends` (karşılıklı arkadaş) / `everyone`. Bölümler: roller; eğitim (seviye + bölüm); okul; sınıf (eğitim de görünürse gösterilir); iş (şirket + uzmanlık); diller. Sunucu görünmeyen alanları yanıta hiç koymaz; iki yönlü engel varsa hiçbir ayrıntı dönmez. Seçenek listeleri ve seviye/sınıf uyumu sunucuda (tablo kısıtları + RPC) doğrulanır; uyumsuz sınıf kaydedilirken temizlenir. Liste kodları `src/lib/profileOptions.js` ile aynıdır. |
| 2026-11-30 | Reşit olmayanlar için korumacı kural (yaş doğrulaması YOK): eğitim seviyesi ortaokul veya lise ise okul ve sınıf görünürlüğü en fazla `friends` (sunucu `everyone`'ı indirir, tablo kısıtı da engeller) ve bu bilgiler lobi aramasına, filtrelere ve dağılımlara hiç girmez. Farklı seviye beyan eden kullanıcıyı korumaz; yayın öncesi yaş/görünürlük politikası gerekir. |
| 2026-11-30 | Kurum adı eşleştirme: `private.normalize_institution` (Türkçe karakter sadeleştirme, küçük harf, noktalama/fazla boşluk temizliği, "üniversitesi/university/inc/ltd…" eklerinin çıkarılması) → `university_key` / `company_key`. Kısaltma ile uzun ad eşleşmez; harici kurum API'si yok. Roller ve kurumlar kullanıcı beyanıdır; yetki veya doğrulanmış unvan değildir. |
| 2026-11-30 | Lobi çalışma dili: `rooms.language` (ISO 639-1, isteğe bağlı; eski lobilerde null → "Belirtilmemiş", sahte dil atanmaz). Yeni 6 parametreli `create_room` (aynı kilit kalıbı); eski 5 parametreli sürüm uyumluluk için duruyor. `room_json` `language` döndürür. |
| 2026-11-30 | Global lobi araması: tek RPC `search_public_rooms(p_search, p_filters)` → lobiler (≤ 50), toplam sayı, dağılımlar ve filtre seçenekleri birlikte; lobi başına sorgu yok. Yalnızca herkese açık ve açık lobiler (en yeni 200 değerlendirilir). Filtreler aynı anda kullanılabilir; eşleşme lobi genelindeki dağılım üzerinden (farklı filtrelerin aynı kişide olması gerekmez). Profil verisi lobi tablolarına kopyalanmaz. Eski `list_public_rooms` ana sayfa kartı ve geri dönüş için duruyor. Arama salt okunurdur: kopmuş kullanıcı temizliği (`cleanup_stale_users`) her aramada çağrılmaz, mevcut pg_cron işi dakikada bir yapar (üye sayıları en fazla ~1 dk gecikmeli; kapasite katılma RPC'lerinde doğrulanır). |
| 2026-11-30 | Dağılım/filtre gizliliği: yalnızca `everyone` bilgiler; korumalı seviyelerin okul/sınıfı hiç; çağıranla engel ilişkisi olanların bilgisi hiç. Küçük grup kuralı (2026-11-30 inceleme düzeltmesi): bir üniversite, şirket veya sınıf değeri yalnızca lobide en az 3 aktif üye VE o değerde en az 2 kişi varsa gösterilir. Dağılım kartları, metin araması, filtreler ve filtre seçenekleri aynı görünür kümeyi kullanır (gizli/saklanan bilgi filtreyle yoklanamaz). **Bu kural tam anonimlik sağlamaz** (giriş-çıkış farkı veya katılımcıları tanıma ile çıkarım mümkün); prototip eşiğidir. Ülke, rol ve eğitim seviyesi her lobi boyutunda gösterilir: **ülke bilgisi herkese açıktır** (`profiles.country_code`, giriş yapmış herkes doğrudan okuyabilir, görünürlük ayarı yok); rol/seviye kullanıcı "Herkes" seçtiyse profilde de açık. **Yaş doğrulaması yoktur** (yaş toplanmıyor). |
| 2026-11-30 | Dağılım yenileme: yeni Realtime kanalı veya heartbeat yok. Çalışma Odaları sayfası açıkken ve sekme görünürken 60 sn'de bir, sekmeye dönünce, arama/filtre değişince (300 ms bekleme) ve "Listeyi yenile" ile tek RPC. Gelişmiş profil bilgileri `profileCache`'e konmaz (izleyiciye göre değişir); profil penceresi her açılışta güncel bilgiyi çeker. |
| 2026-12-01 | Ortak seçim bileşeni `SearchableSelect` (yeni paket yok): uzun listeler ~280px'de kayar, Türkçe karakter/büyük-küçük harf duyarsız arama ve alternatif adlar, tekli/çoklu seçim, kaldırılabilir etiketler, Escape/dışarı tıklama, klavye. Liste `document.body`'ye çizilir ve ekrana göre konumlanır (kart taşmasında kesilmez); `<dialog>` içinde kullanılmaz. Kısa ve iyi çalışan seçimler (rol etiketleri, 3 seçenekli görünürlük) yerel kaldı. |
| 2026-12-01 | Yerel kataloglar (harici API yok, resmî/eksiksiz değil): üniversite (300; anahtar, standart ad, ülke, kısaltmalar), bölüm (81; kurumdan kuruma değişen kısaltmalar alternatif ad), lobi konu etiketleri (60, 5 kategori). Tek kaynak `src/lib/catalog/*.js`; sunucu kopyası migration'da (`private.university_catalog`, `private.topic_tags`, `private.department_codes()`), INSERT listesi JS'den üretildi. Anahtarlar sabittir; katalog değişikliği yeni migration ister. |
| 2026-12-01 | Üniversite eşleştirme: katalogdan seçim → `university_id`, dağılım/filtre anahtarı `cat:<anahtar>`, görünen ad standart ad. Elle yazılan ad katalog adına/kısaltmasına birebir (normalleştirilmiş) uyarsa sunucu bağlar; uymazsa serbest metin kalır. Eski kayıtlar migration'da aynı kuralla bağlandı; eşleşmeyenler korundu. Bölüm: `department_id` (kod listesi sunucuda doğrulanır) veya serbest metin. |
| 2026-12-01 | Lobi konu etiketleri `rooms.topic_tags` (≤ 3) lobiye aittir; katılımcı profillerinden türetilmez. Kodlar `create_room` (7 parametre) içinde `private.topic_tags`'a karşı doğrulanır. Zorunlu `topic` metni korunur ("özel konu açıklaması"; boşsa etiket adlarından üretilir). Konu filtresi `topic_tag`: lobinin etiketlerinden biriyle eşleşme. Ana arama etiketlerin alternatif adlarını ve katalog üniversite kısaltmalarını sunucuda tarar. Gizlilik ve küçük grup kuralları değişmedi. |
| 2026-12-02 | Çalışma istatistikleri ayrı tabloda saklanmaz: her istekte `study_intervals` odak aralıklarından (mola hariç, aralık başına bir kez) ve `goals`'tan sunucuda hesaplanır. Tek RPC `get_my_study_stats(tz)` tüm kartları besler; Takvim için `get_my_study_days` (≤ 62 gün). Gün sınırları tarayıcının IANA saat dilimiyle (geçersizse UTC); gece yarısını aşan aralık bölünür. Aktif açık aralık, bağlantı sinyali tazeyse şimdiye, değilse son sinyale kadar sayılır (kopma kuralıyla aynı). |
| 2026-12-02 | Günlük seri: seri günü = günde ≥ 10 dk odak. Mevcut seri bugün eşik dolduysa bugünden, dolmadıysa dünden geriye ardışık günler (dünkü seri bugün sıfırlanmaz); bir tam gün atlanınca biter. En uzun seri tüm geçmişten. Çalışılan gün = ≥ 60 sn; günlük ortalama = toplam / çalışılan gün. |
| 2026-12-02 | Profil istatistik paylaşımı: `profile_details.stats_visibility` (varsayılan `only_me`; `friends`/`everyone`). `get_user_profile` → `stats` yalnızca görünürse ve engel yoksa; yalnızca özet (toplam, çalışılan gün, mevcut/en uzun seri, tamamlanan hedef), günlük geçmiş hiçbir zaman. Başkasının serisi `profile_details.time_zone` (kişinin son kullandığı saat dilimi) ile hesaplanır. |
| 2026-12-02 | Hedefler ve Takvim sayfaları mevcut `goals` tablosu/RLS ile çalışır (yeni tablo yok; başlık ve tarih düzenleme mevcut UPDATE izinleriyle). Değişiklikten sonra kabuktaki bugünkü hedefler sessizce yenilenir. Takvim yeni bir etkinlik sistemi değildir. Demo veriler (`demoData.js`, `DemoBadge`) kaldırıldı; uygulamada sahte istatistik yok. |
| 2026-11-28 | Hesaptan bilinçli çıkış: önce `leave_room` çağrılır (çalışma oturumu bitirilir, lobiden ayrılınır; en fazla 4 sn beklenir), ardından hesaptan çıkılır. Ayrılma isteği başarısız olursa çıkış yine denenir; oturum sunucuda 150 sn / 10 dk kuralıyla kapanır. (Önceki "çıkış lobiden ayrılmaz" kararının yerine geçer.) |

### Görsel Tasarım

`DESIGN.md` §4 — **Sage & Wood paleti (onaylı):**

| Değişken | Renk | Kullanım |
| --- | --- | --- |
| `--color-bg` | `#A8BBA0` | Ana arka plan |
| `--color-surface` | `#D3DFC9` | Pastel yeşil kartlar, hedef satırları |
| `--color-primary` | `#547451` | Grafik çubukları, ikonlar |
| `--color-wood` | `#A08060` | Vurgu (en iyi gün çubuğu, mola durumu) |
| `--color-cream` | `#E5DCCB` | Krem kartlar, menüdeki metin |
| `--color-text` | `#293B2D` | Ana metin, sol menü zemini |

**Türetilmiş tonlar (geçici prototip kararı, kontrast için):**

| Değişken | Renk | Neden |
| --- | --- | --- |
| `--color-primary-strong` | `#3F5A3D` | Krem yazılı butonlar. `#547451` üzerinde krem yazı ~3,9:1 kontrastla 4,5:1 hedefinin altında kalıyordu |
| `--color-wood-dark` | `#7A5F45` | Avatar ve illüstrasyon ayrıntıları |
| `--color-text-muted` | `#46584A` | Yardımcı metin; yalnızca krem ve pastel yüzeylerde |

Yazı tipi sistem sans-serif (`system-ui`). Nihai font, logo ve favicon seçilmedi.

## Henüz Karar Verilmemiş Konular

Ayrıntılı liste için `DESIGN.md` §13'e bakın.

- Yazı tipi, logo, favicon, özgün illüstrasyonlar ve mobil navigasyon davranışı
- Çalışma odası ekranının nihai görsel düzeni (2D oda, avatar animasyonları, dekoratif görseller)
- Lobi kurucusunun yetkileri (lobi düzenleme, üye çıkarma, kurucu ayrılınca devir) ve lobilerin kapanma kuralları
- Davet kodunun yenilenmesi/iptali
- Mobil tarayıcılar arka plana alındığında oturumun 150 sn sonra kesilmesinin kullanıcı deneyimi (zaman sınırları prototip için kabul edildi)
- Ana sayfa dışındaki ekranların görsel düzeni
- Kalıcı yönlendirme çözümü (URL tabanlı router kullanılıp kullanılmayacağı)
- Rank, rozet ve karakter sistemi olup olmayacağı
- Supabase veri modeli, tablolar ve RLS politikaları (kullanıcı, lobi, mesaj, arkadaşlık vb.)
- E-posta doğrulamasının ne zaman zorunlu yapılacağı; şifre sıfırlama, profil düzenleme ve hesap silme akışları
- Yaşa uygunluk ve küçük yaştaki kullanıcılar için gizlilik kuralları (DESIGN.md §10)
- Sohbet moderasyonu (mesaj bildirme, kurucunun mesaj silmesi, engelleme) — bu aşamada yok
- Kullanıcı engelleme, şikâyet ve moderasyon kuralları (gerçek kullanıcılara açılmadan önce gerekli)
- Kullanıcı adı değiştirme sıklığı ve ayrılmış adlar (şu an sınırsız değiştirilebilir)
- Profil istatistikleri (toplam süre, seri, ustalık) nasıl hesaplanacak ve kimlere gösterilecek (geliştirme sırasında 3. görev)
- Gelişmiş profil: gizlenebilir alanların erişim modeli (profiles tablosu şu an herkese okunabilir), yaş/reşit olmama bilgisinin nasıl ele alınacağı, kurum adlarının normalizasyonu, "Diğer" eğitim seviyesinin sınıf seçenekleri
- Global lobi: filtre eşleşme kuralının nihai tanımı (varsayılan lobi geneli), küçük gruplarda dağılım gösterimi için alt eşik
- Çalışma sayacının işleyişi (ör. Pomodoro olup olmayacağı)
- Günlük seri ve ilerlemenin nasıl hesaplanacağı
- Durum yönetimi yaklaşımı (şu an yalnızca React state ve bir özel hook)
- Önceki günlerden kalan tamamlanmamış hedeflerin Bugünkü Odak'ta gösterilip gösterilmeyeceği; hedef geçmişi
- Profil düzenleme ve kullanıcı adı değiştirme kuralları (ayrılmış adlar, değiştirme sıklığı)
- Test altyapısı (şu an test yok)
