# StudyCircle — İlerleme

Son güncelleme: 2026-11-28

## Mevcut Durum

Ana sayfa (dashboard) ve temel navigasyon kodlandı. Tasarım kaynağı `DESIGN.md` ve onaylı referans `docs/design/dashboard-reference.png`. Tüm veriler örnek (demo) veridir. Ana sayfa dışındaki menü bölümleri henüz geliştirilmedi, "önizleme" ekranı gösteriyor.

Supabase bağlantı altyapısı hazırlandı ve gerçek projeye bağlantı test edildi (Auth servisine erişim başarılı).

Supabase Auth ile gerçek hesap sistemi kodlandı: kayıt, giriş, çıkış, oturum koruma. Oturum yoksa yalnızca giriş/kayıt ekranı açılıyor. Kullanıcı farklı hesaplarla kayıt, giriş, çıkış ve F5 sonrası oturum korunmasını manuel olarak test etti; başarılı.

Kullanıcı profilleri (`profiles`) ve kalıcı hedefler (`goals`) tamamlandı. SQL migration'lar kullanıcı tarafından Supabase SQL Editor'da başarıyla uygulandı. Bugünkü Odak kartı Supabase'e bağlı; kullanıcı kalıcı hedef sisteminin manuel testlerinin tamamının başarılı olduğunu bildirdi.

Sıradaki ana geliştirme: çalışma lobileri (oluşturma, katılma/ayrılma, katılımcıları anlık görme, canlı çalışma süreleri, çalışma/mola durumları) ve arkadaş ekleme. Günlük seri, ustalık sistemi ve Türkiye Çalışma Ormanı haritası sonraki aşamalara bırakıldı.

Son başarılı commit: `ce75b8b` (Integrate Supabase and implement authentication). Bu çalışma "Implement persistent user profiles and daily goals" mesajıyla commit ediliyor.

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
| 2026-11-28 | Profiller ve kalıcı hedefler: SQL migration'lar + Bugünkü Odak'ın Supabase'e bağlanması (ayrıntılar aşağıda) | "Implement persistent user profiles and daily goals" |
| 2026-11-28 | Bugünkü Odak kartı tasarım düzeltmesi: sabit yükseklik, kaydırılabilir liste (DESIGN.md §15.1) | "Implement persistent user profiles and daily goals" |
| 2026-11-28 | SQL migration'lar kullanıcı tarafından Supabase'de uygulandı | — |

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

**Sıradaki ana geliştirme önceliği (kullanıcı kararı, 2026-11-28):**

- [ ] Çalışma lobisi oluşturma
- [ ] Lobilere katılma ve ayrılma
- [ ] Katılımcıları anlık görme
- [ ] Canlı çalışma süreleri
- [ ] Çalışma ve mola durumları
- [ ] Arkadaş ekleme

**Sonraki aşamalara bırakılanlar:** günlük seri, ustalık sistemi, Türkiye Çalışma Ormanı haritası.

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
| 2026-11-28 | Bugünkü Odak kartı çok hedef eklenince uzuyor, yanındaki kartların boyutunu bozuyordu (kullanıcının manuel testi) | Liste yüksekliği içerik kadar büyüyor ve grid satırını uzatıyordu | Liste alanına sabit yükseklik ve `overflow-y: auto`; başlık, ilerleme çubuğu ve form sabit (DESIGN.md §15.1). Görsel doğrulama kullanıcıda |
| 2026-11-28 | Headless Chrome ekran görüntüsü komutu takıldı (60 sn zaman aşımı) | `--virtual-time-budget` seçeneği, Vite geliştirme sunucusunun açık tuttuğu HMR bağlantısı nedeniyle bitmiyor olabilir (doğrulanmadı) | Komut durduruldu; kullanıcının isteğiyle otomatik görsel test atlandı |
| 2026-11-28 | `vite preview` başlatılamadı: "Found another Vite preview process" | Önceki oturumda başlatılan önizleme sunucusu kapanmamıştı (arka plan görevi durdurulsa da alt süreç çalışmaya devam etmişti) | Var olan sunucu ekran görüntüleri için kullanıldı, ardından süreç kapatıldı |
| 2026-11-28 | 1440px'te "Bugünkü Odak" başlığı iki satıra kırılıyordu | Dar sütunda başlık ile sayaç aynı satıra sığmıyordu | `.card-header` satır kaydırmalı yapıldı, başlık daralmıyor |
