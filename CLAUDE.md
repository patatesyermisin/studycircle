# CLAUDE.md

Bu dosya, StudyCircle üzerinde çalışan Claude Code (ve diğer geliştiriciler) için kalıcı talimatları içerir.

## Zorunlu Çalışma Kuralları

1. **Her yeni görevden önce** `PROJECT_CONTEXT.md` ve `PROGRESS.md` dosyalarını oku.
2. **Her geliştirme sonrasında** ilgili dokümantasyonu güncelle (en az `PROGRESS.md`; mimari veya karar değiştiyse `PROJECT_CONTEXT.md` ve bu dosya).
3. **Mevcut tasarımı ve çalışan özellikleri izinsiz değiştirme.** Bir değişiklik mevcut davranışı etkileyecekse önce kullanıcıya sor.
4. **Daha önce tamamlanan işleri gereksiz yere yeniden yapma.** `PROGRESS.md` içindeki "Tamamlanan İşler" bölümünü kontrol et.
5. **Önemli teknik kararları ve karşılaşılan hataları kaydet.** Kararlar `PROJECT_CONTEXT.md` → "Tasarım ve Teknik Kararlar", hatalar `PROGRESS.md` → "Karşılaşılan Hatalar ve Çözümler" bölümüne yazılır.

## İletişim

- Kullanıcıyla **Türkçe** iletişim kurulur.
- Kullanıcı hackathona tek başına katılıyor; açıklamalar net ve kısa olmalı.
- Henüz karar verilmemiş konularda varsayım yapma, uydurma; kullanıcıya sor.

## Proje Mimarisi

- **Tür:** Tek sayfalık uygulama (SPA), React + Vite.
- **Dil:** JavaScript (TypeScript kullanılmıyor).
- **Stil:** Düz CSS (CSS framework'ü yok).
- **Backend:** Supabase (`src/lib/supabaseClient.js`). Auth (e-posta + şifre), PostgreSQL tabloları `profiles`, `goals` ve çalışma lobileri (`rooms`, `room_members`, `study_sessions`, `study_intervals`; `private` şemasında `room_invites`, `heartbeats`). Lobi sohbeti: `room_messages` (yalnızca `get_room_messages` / `send_room_message` RPC'leriyle erişilir). Realtime: lobi başına `room:<id>` özel kanalı; veritabanı trigger'ları yalnızca "room_changed" ve "chat_message" sinyalleri gönderir (içerik yok), veri her zaman RPC ile okunur. Sohbet aynı kanalı kullanır (`studyRoom.subscribeChat`); yeni kanal açılmaz. Presence ve `postgres_changes` kullanılmaz.
- **Lobi kuralları sunucudadır:** Lobi/oturum tablolarına istemci yalnızca SELECT yapar; tüm yazma işlemleri `security definer` RPC'lerle (`create_room`, `join_*`, `leave_room`, `start_focus`, `start_break`, `end_session`, `heartbeat`). Süreler yalnızca sunucu zaman damgalarından hesaplanır; istemciden süre gönderilmez.
- **Lobi SQL'inde kilit kuralı:** Kullanıcı durumunu değiştiren her RPC önce `private.lock_user` alır ve `private.expire_user_if_stale` çalıştırır. Kilit sırası: kullanıcı → lobi satırı → oturum satırı. Başkası adına temizlik kilit beklemez (try-lock / `SKIP LOCKED`). Yeni lobi RPC'leri bu kalıba uymalı. Sohbet: `send_room_message` de bu kalıbı izler ve INSERT'ten önce lobi başına sohbet kilidini (7303) alır; istemci "son alınan mesaj numarasını" yalnızca sunucu sorgusundan ilerletir.
- **Profil ve arkadaşlık:** `profiles` genişletildi (avatar, fotoğraf yolu, ülke, biyografi); profil yalnızca RPC'lerle güncellenir. Profil fotoğrafları özel `avatars` Storage bucket'ında; imzalı URL'ler `src/lib/avatarUrls.js` önbelleğinden alınır (render içinde URL üretme). Lobi/sohbet avatarları `src/lib/profileCache.js` ile toplu okunur; avatar için her yerde `UserAvatar` kullanılır. Arkadaşlıklar `friendships` (çift başına tek satır), tüm işlemler RPC ile (`src/lib/friendsApi.js`). Profil penceresi uygulama kabuğunda tek yerde; başka ekranlar `useProfileViewer().openProfile(userId)` çağırır. Başka kullanıcılara e-posta, son görülme zamanı veya çalışma geçmişi gösterilmez.
- **Gelişmiş profil:** roller, eğitim, iş ve diller `public.profiles`'a EKLENMEZ (tablo herkese okunabilir); Data API'ye kapalı `private.profile_details` tablosundadır ve yalnızca `get_my_profile_details` / `update_my_profile_details` / `get_user_profile` (`details`, görünürlüğe göre sunucuda süzülür) ile erişilir. Varsayılan görünürlük "Yalnızca ben". Seçenek kodları `src/lib/profileOptions.js` ile migration'daki listeler aynı olmalı. Ortaokul/lise okul ve sınıf bilgisi herkese açılamaz ve lobi aramasına girmez. Bu bilgiler `profileCache`'e konmaz.
- **Global lobi araması:** `search_public_rooms(p_search, p_filters)` tek RPC'de lobiler, dağılımlar ve filtre seçeneklerini döndürür (`useRoomSearch`); yalnızca "Herkes" bilgiler, küçük grup kuralı (kurum/sınıf: lobi ≥ 3 üye ve değer ≥ 2 kişi; tam anonimlik değildir) ve filtrelerin yalnızca gösterilen dağılımlarla eşleşmesi sunucudadır. Özel lobiler hiçbir zaman dahil edilmez. Lobi dili `rooms.language` (null = belirtilmemiş).
- **Seçim listeleri ve kataloglar:** uzun seçimler için ortak `components/SearchableSelect` kullanılır (body'ye çizilir; `<dialog>` içinde kullanma). Üniversite/bölüm/konu etiketi katalogları `src/lib/catalog/*.js` içindedir ve sunucuda aynı anahtarlarla durur (`private.university_catalog`, `private.department_codes()`, `private.topic_tags`); katalog değişirse yeni migration yaz, anahtarları değiştirme/silme. Arama normalleştirmesi `src/lib/textSearch.js` ↔ `private.normalize_search`.
- **Özel mesajlar (DM):** `dm_conversations`, `dm_messages`, `user_blocks`, `private.reports`; erişim yalnızca RPC (`src/lib/dmApi.js`). Kullanıcı başına tek Realtime kanalı `user:<id>` uygulama kabuğundaki `useDirectMessages` içinde açılır (tekrar çağrılmamalı; `dm` nesnesi prop olarak iletilir). Sinyaller içerik taşımaz. DM yazma RPC'leri arkadaşlık çift kilidini (7304) kullanır; kilit sırası gönderen (7306/7307) → çift (7304). Lobi daveti kartı yalnızca sunucunun ürettiği `room_invite` mesajında çizilir.
- **Sohbet fotoğrafları:** `chat_images` (yalnızca Storage yolu + metadata) ve özel `chat-images` bucket'ı. Yükleme: sunucu yolu üretir (`create_chat_image_upload`) → Storage'a yükle → gönderim RPC'si doğrulayıp bağlar (`send_room_image_message`, `send_dm_image`). İstemcide ortak parçalar: `useImageAttachment`, `features/chat-images/*`, `chatImagesApi.js`; imzalı URL'ler `signedUrlCache` fabrikasıyla (avatar ve sohbet fotoğrafı ayrı önbellek). Storage nesneleri SQL ile silinmez; silme yalnızca Storage API ile.
- **Lobi durumu uygulama genelindedir:** `useStudyRoom` uygulama kabuğunda bir kez çalışır (Realtime kanalı + 30 sn bağlantı sinyali). Yeni bir yerde tekrar çağrılmamalı; `studyRoom` nesnesi prop olarak iletilir. Şema `supabase/migrations/` içindeki SQL dosyalarıyla yönetilir; kullanıcı bunları SQL Editor'da uygular. Yayın: Vercel (https://studycircle-bice.vercel.app/, kullanıcı yönetir). Hackathon teslimi `hackathon` remote'una `hackathon-release` branch'inden normal push ile yapılır (force push yok).
- **Veri erişimi:** Bileşenler Supabase'i doğrudan çağırmaz; `src/lib/*Api.js` fonksiyonları ve `src/hooks/` içindeki hook'lar üzerinden erişir.
- **Oturum:** `src/features/auth/AuthProvider.jsx` (`main.jsx` içinde uygulamayı sarar). Bileşenler oturuma `useAuth()` ile erişir. `App.jsx` oturum durumuna göre yükleme ekranı, giriş/kayıt ekranı veya uygulama kabuğunu gösterir. Kabuk `key={user.id}` ile render edilir; kullanıcı değişince geçici state sıfırlanır.
- **Yönlendirme (routing):** Router kütüphanesi yok. Görünüm geçişi `App.jsx` içinde React state (`activeView`) ile yapılır; URL değişmez. Bu geçici bir prototip kararıdır.
- **Veri:** Tüm veriler Supabase'ten gelir; demo veri katmanı kaldırıldı (2026-12-02). Çalışma istatistikleri ve günlük seri ayrı tabloda saklanmaz: `get_my_study_stats(tz)` tek RPC ile `study_intervals` (yalnızca odak) ve `goals`'tan hesaplar (`src/lib/statsApi.js`, `useStudyStats`); kart başına sorgu açma. Hedefler/Takvim sayfaları `useGoalList` ile aynı `goals` kayıtlarını kullanır ve değişiklikten sonra kabuktaki `goalsState.refresh()` çağrılır. Başkalarının istatistikleri yalnızca `get_user_profile` → `stats` (paylaşım ayarına göre sunucuda süzülür).
- **Tasarım kaynağı:** `DESIGN.md` ve onaylı ana sayfa referansı `docs/design/dashboard-reference.png`.

### Klasör Yapısı

```
studycircle/
├── index.html              → HTML girişi (lang="tr", başlık "StudyCircle")
├── .env.example            → Ortam değişkeni şablonu (git'e yüklenir)
├── .env.local              → Gerçek Supabase bilgileri (git'e YÜKLENMEZ)
├── public/                 → Statik dosyalar (boş)
├── docs/design/            → Tasarım referans görseli (dashboard-reference.png)
├── supabase/migrations/    → SQL migration dosyaları (profiles, goals, çalışma lobileri, Realtime; RLS ve GRANT'ler)
├── DESIGN.md               → Tasarım ve kullanıcı deneyimi rehberi
├── CLAUDE_TASK.md          → Frontend görev metni
├── src/
│   ├── main.jsx            → React giriş noktası (StrictMode + AuthProvider)
│   ├── App.jsx             → Oturuma göre ekran seçimi + uygulama kabuğu (menü, üst bar, görünüm geçişi)
│   ├── App.css             → Kabuk düzeni (sol menü + içerik alanı)
│   ├── index.css           → Global stiller (token'ları import eder)
│   ├── assets/             → (boş)
│   ├── styles/
│   │   └── tokens.css      → Renk, köşe, gölge ve font değişkenleri
│   ├── lib/
│   │   ├── statsApi.js     → Çalışma istatistikleri, takvim günleri, istatistik paylaşım ayarı
│   │   ├── statsView.js    → İstatistiklerden haftalık / son n gün serileri
│   │   ├── dates.js        → Yerel gün anahtarları, ay ızgarası, Türkçe tarih ve süre biçimleri
│   │   ├── supabaseClient.js → Supabase istemcisi (bilgiler eksikse null)
│   │   ├── goalsApi.js     → goals tablosu işlemleri
│   │   ├── profilesApi.js  → profiles tablosu işlemleri
│   │   ├── dbErrors.js     → Veritabanı hatalarının Türkçe mesajları
│   │   ├── roomsApi.js     → Lobi ve çalışma oturumu RPC çağrıları
│   │   ├── roomErrors.js   → Lobi hata kodlarının Türkçe mesajları
│   │   ├── studyTime.js    → Sayaç hesapları ve durum etiketleri
│   │   ├── chatApi.js      → Lobi sohbeti RPC çağrıları
│   │   ├── avatarTone.js   → Kullanıcıya göre kararlı avatar tonu
│   │   ├── avatars.js      → Hazır avatar listesi (anahtarlar migration ile aynı)
│   │   ├── signedUrlCache.js → Özel bucket'lar için imzalı URL önbelleği fabrikası
│   │   ├── avatarUrls.js   → Profil fotoğrafı imzalı URL önbelleği (1 saat)
│   │   ├── chatImageUrls.js → Sohbet fotoğrafı imzalı URL önbelleği (10 dk)
│   │   ├── chatImagesApi.js → Sohbet fotoğrafı yükleme hakkı, yükleme, temizlik
│   │   ├── chatImageErrors.js → Sohbet fotoğrafı hata mesajları
│   │   ├── profileCache.js → Lobi/sohbet için toplu profil önbelleği (5 dk)
│   │   ├── imageResize.js  → Profil (512px kare) ve sohbet (1600px, 500 KB) fotoğrafı hazırlama
│   │   ├── countries.js    → Ülke kodları, Türkçe adlar, bayrak
│   │   ├── profileOptions.js → Roller, eğitim seviyesi/sınıf, diller, görünürlük seçenekleri
│   │   ├── catalog/        → universities.js, departments.js, topicTags.js (yerel kataloglar)
│   │   ├── selectOptions.js → SearchableSelect seçenek listeleri
│   │   ├── textSearch.js   → Türkçe duyarsız arama normalleştirmesi ve sıralama
│   │   ├── roomFilters.js  → Global lobi filtre anahtarları (boş filtre, sunucuya gönderilecek hâl)
│   │   ├── friendsApi.js   → Arama, profil, arkadaşlık ve çevrim içi RPC çağrıları
│   │   ├── socialErrors.js → Profil, arkadaşlık, DM, engelleme ve şikâyet hata mesajları
│   │   ├── dmApi.js        → Özel mesaj, okundu, engelleme ve şikâyet RPC çağrıları
│   │   ├── navigation.js   → Menü öğeleri
│   │   └── format.js       → Süre biçimlendirme, saate göre selamlama
│   ├── hooks/
│   │   ├── useGoals.js     → Bugünün hedefleri (Supabase; yükleme/hata durumu)
│   │   ├── useProfile.js   → Oturum açan kullanıcının profili
│   │   ├── useStudyRoom.js → Aktif lobi, canlı kanal, bağlantı sinyali, sayaç işlemleri, çıkışta ayrılma
│   │   ├── useRoomChat.js  → Lobi sohbeti: son 50 mesaj, yalnızca yeni mesajları çekme, gönderme
│   │   ├── useFriends.js   → Arkadaşlar ve istekler (toplu sorgu; isteğe bağlı 60 sn yenileme)
│   │   ├── useUserSearch.js → Kullanıcı adıyla arama (debounce, en az 2 karakter)
│   │   ├── usePresencePing.js → Lobi dışında yaklaşık çevrim içi sinyali
│   │   ├── useDirectMessages.js → DM bildirim kanalı, okunmamış toplamı, kurtarma (uygulama genelinde bir kez)
│   │   ├── useDmOverview.js, useDmConversation.js → Konuşma listesi ve tek konuşma
│   │   ├── useImageAttachment.js → Yazma alanındaki fotoğraf (seç, hazırla, yükle, kaldır)
│   │   ├── useChatImageUrl.js → Sohbet fotoğrafı imzalı URL'si (görünür olunca)
│   │   ├── useAvatarUrl.js, useUserProfile.js → Önbellek hook'ları
│   │   ├── usePublicRooms.js → Açık lobi listesi (ana sayfa kartı)
│   │   ├── useRoomSearch.js → Global lobi araması, filtreler, dağılımlar (60 sn / sekmeye dönüşte yenileme)
│   │   ├── useStudyStats.js → Kendi çalışma istatistiklerin (tek RPC; sekmeye dönüşte yenilenir)
│   │   ├── useGoalList.js  → Tarih aralığındaki hedefler (Hedefler, Takvim): ekle, tamamla, düzenle, sil
│   │   └── useNow.js       → Ekran sayaçları için saniyelik zaman
│   ├── components/         → Ortak bileşenler
│   │   ├── Sidebar, Header, ProfileMenu, Card, Avatar (.jsx + .css)
│   │   ├── UserAvatar      → Fotoğraf → hazır avatar → baş harfler
│   │   ├── SearchableSelect → Aranabilir tekli/çoklu seçim listesi
│   │   ├── PresetAvatar    → 10 özgün SVG hayvan avatarı
│   │   ├── CountryFlag     → Ülke adı ve bayrağı (emoji yoksa kod rozeti)
│   │   ├── Icon.jsx        → Özgün çizgisel SVG ikon seti
│   │   └── illustrations/  → Yer tutucu SVG'ler: LogoMark, ForestLandscape, LibraryRoom, Sprout
│   ├── features/
│   │   ├── auth/           → Hesap sistemi: AuthProvider, AuthContext, useAuth, authUser,
│   │   │                     validation, authErrors, AuthPage, LoginForm, SignUpForm,
│   │   │                     FormField, PasswordField, AuthLoading
│   │   ├── home/           → Ana sayfa kartları: HeroCard, TodayFocusCard, FeaturedRoomCard,
│   │   │                     QuickActions, WeeklyProgressCard, StreakCard, FriendsSummaryCard
│   │   ├── rooms/          → Lobi arayüzü: RoomList, RoomFilters, RoomDistributions, RoomTopic, CreateRoomForm, JoinByCodeForm, RoomView,
│   │   │                     StudyControls, ParticipantCard, InviteCodePanel, RoomChat, rooms.css
│   │   ├── friends/        → UserRow, FriendActionButtons, PresenceBadge, FriendRoomJoin, friends.css
│   │   ├── profile/        → ProfileDialog, ProfileForm, ProfileDetailsForm, ProfileDetailsView, AvatarPicker, profileViewer (context)
│   │   ├── messages/       → ConversationList, ConversationView, RoomInviteCard, messages.css
│   │   ├── safety/         → ReportDialog, BlockedUsersCard, safety.css
│   │   ├── chat-images/    → ImageAttachControls, ChatImage, ImageViewerDialog, chatImages.css
│   │   ├── stats/          → StatTile, StudyBarChart, StreakMeter, ProfileStatsGrid, stats.css
│   │   └── goals/          → GoalItem, GoalProgress, goals.css (Hedefler ve Takvim ortak)
│   └── pages/
│       ├── HomePage        → Ana sayfa (CSS Grid bento düzeni)
│       ├── RoomsPage       → Çalışma Odaları: lobi listesi/oluşturma veya canlı lobi ekranı
│       ├── FriendsPage     → Arkadaşlar: liste, durumlar, arama, istekler
│       ├── ProfilePage     → Profilim: bilgiler, avatar, fotoğraf, istatistikler (paylaşım ayarı), engellenenler
│       ├── MessagesPage    → Mesajlar: konuşma listesi ve konuşma
│       ├── GoalsPage       → Hedefler: tarihli hedefler, filtreler, gruplar, tamamlama yüzdesi
│       ├── ProgressPage    → Gelişim: özet kartları, haftalık/aylık grafik, seri, son oturumlar
│       ├── CalendarPage    → Takvim: aylık ızgara, çalışma yoğunluğu, seri günleri, güne hedef
│       └── PlaceholderPage → Tanımsız görünüm için yedek önizleme ekranı
├── eslint.config.js
├── vite.config.js
└── package.json
```

**Klasörlerin kullanım amacı (mevcut koda göre):**

| Klasör | Ne konur |
| --- | --- |
| `components/` | Birden fazla yerde kullanılan genel bileşenler |
| `components/illustrations/` | SVG illüstrasyonlar ve logo |
| `features/<alan>/` | Belirli bir ekrana/alana ait bileşenler (ör. `features/home/`) |
| `pages/` | Menüden açılan sayfa bileşenleri |
| `hooks/` | Özel React hook'ları |
| `lib/` | Veri, sabitler ve yardımcı fonksiyonlar (JSX içermez) |
| `styles/` | Global tasarım token'ları |
| `assets/` | Görsel dosyalar (şu an boş) |

> Not: `src/assets/` ve `public/` boş olduğu için git tarafından takip edilmiyor.

## Kodlama Kuralları

Mevcut koddan çıkarılan kurallar:

- Fonksiyon bileşenleri kullanılır, `export default` ile dışa aktarılır (`App.jsx` örneği).
- Bileşen dosyaları `.jsx` uzantılıdır, bileşen adları PascalCase'dir.
- Her bileşenin stili kendi CSS dosyasında tutulur ve bileşen içinde import edilir (`App.jsx` → `App.css`).
- CSS sınıf adları kebab-case ve bileşen ön ekli yazılır (ör. `.room-card`, `.room-card-title`); varyantlar `--` ile (ör. `.card--green`).
- Renkler, köşeler, gölgeler ve yazı tipleri `src/styles/tokens.css` içindeki CSS değişkenleriyle (`--color-*`, `--radius-*`, `--shadow-*`, `--font-*`) kullanılır; bileşen CSS'ine yeni sabit renk kodu yazılmaz.
- SVG illüstrasyonlarda renkler `style={{ fill: 'var(--color-...)' }}` ile token'lardan alınır.
- Ekran bileşenleri ortak bileşenleri ve verileri dışarıdan prop olarak alır; arayüzde sahte/örnek istatistik gösterilmez (veri yoksa 0 veya boş durum).
- Geliştirilmemiş özellikler çalışıyormuş gibi gösterilmez.
- Erişilebilirlik: semantik HTML, ikon butonlarında `aria-label`, görünür odak, form alanlarında `label`, dekoratif SVG'lerde `aria-hidden`.
- Responsive yaklaşım: sabit genişlik yerine `max-width`, `clamp()` ve esnek düzen; en dar hedef 320px.
- Kod tırnak stili: tek tırnak, noktalı virgül yok (mevcut dosyalardaki gibi).
- Arayüz metinleri Türkçedir.

## Geliştirme Komutları

```bash
npm install       # bağımlılıkları kur
npm run dev       # geliştirme sunucusu
npm run lint      # ESLint kontrolü
npm run build     # üretim derlemesi (dist/)
npm run preview   # derlemeyi önizle
```

Her geliştirmenin sonunda `npm run lint` ve `npm run build` çalıştırılmalı ve sonuç kullanıcıya bildirilmelidir.

## Kısıtlamalar

- Kullanıcı izni olmadan **yeni npm paketi yükleme**.
- Kullanıcı izni olmadan **git commit veya push yapma**.
- Supabase, Vercel veya başka bir servisi kullanıcı istemeden kurma.
- İstenmeyen özellik geliştirme; görev kapsamında kal.
- `.env` dosyaları git'e eklenmez (`.gitignore` ile korunuyor; yalnızca `.env.example` hariç); gizli anahtarlar koda yazılmaz.
- Frontend'de yalnızca Supabase publishable anahtarı kullanılır; secret / service_role anahtarı asla kullanılmaz.
- Kullanıcı onayı olmadan Supabase'de tablo, RLS politikası veya Auth ayarı oluşturulmaz; Supabase panelinde değişiklik gerekiyorsa kullanıcıya adım adım bildirilir.
- Şifre, erişim token'ı, e-posta veya diğer kişisel bilgiler konsola yazdırılmaz.
- `user_metadata` kullanıcı tarafından değiştirilebilir; yalnızca görüntüleme için kullanılır, yetkilendirme kararlarında kullanılmaz.
- Sahte giriş veya localStorage tabanlı sahte hesap sistemi kurulmaz; demo veriler gerçek kullanıcı verisiymiş gibi gösterilmez.
- Kullanıcı onayı olmadan gerçek Supabase hesabı oluşturan test yapılmaz; bu testler kullanıcıya manuel kontrol listesi olarak verilir.
- SQL migration'lar Supabase'de Claude tarafından çalıştırılmaz; kullanıcıya SQL Editor adımları verilir. Yeni tablolarda RLS açılır, `anon` erişimi verilmez ve GRANT'ler açıkça yazılır (projede otomatik API izinleri kapalı).
- Veritabanı işlemleri başarısızsa arayüz başarılıymış gibi davranmaz; Türkçe hata mesajı gösterilir.
