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

### Supabase (Auth kullanımda, veritabanı yok)

- **Proje:** StudyCircle, ücretsiz plan, Frankfurt bölgesi.
- **Ayarlar (kullanıcının bildirdiği):** Data API açık, otomatik RLS açık, otomatik tablo erişim izinleri kapalı.
- **Ayarlar (Auth API'den okunan, 2026-11-28):** E-posta sağlayıcısı açık, yeni kayıt açık, `mailer_autoconfirm` açık (e-posta doğrulaması zorunlu değil).
- **Frontend:** İstemci `src/lib/supabaseClient.js` içinde. `VITE_SUPABASE_URL` ve `VITE_SUPABASE_PUBLISHABLE_KEY` değişkenlerini `.env.local` dosyasından okur (şablon: `.env.example`). Bilgiler eksikse `supabase` = `null` olur; giriş ekranı uyarı gösterir ve formlar devre dışı kalır.
- **Auth:** E-posta + şifre ile kayıt, giriş, çıkış ve oturum koruma (`src/features/auth/`). Görünen ad `user_metadata.display_name` içinde.
- **Henüz yok:** Veritabanı tabloları (`profiles` dahil), RLS politikaları, gerçek zamanlı özellikler, şifre sıfırlama.
- Hangi verilerin Supabase'e taşınacağı ve veri modeli henüz kesinleşmedi.

### Planlanan (henüz kurulmadı)

- **Vercel:** Yayınlama (deploy) için planlanıyor.

## Planlanan Temel Özellikler

Durum etiketleri:

- **Çalışıyor (backend):** Supabase üzerinden gerçekten çalışıyor.
- **Çalışıyor (yerel):** Arayüzde gerçekten çalışıyor, ancak veri yalnızca tarayıcı belleğinde; kalıcılık ve backend yok.
- **Demo:** Arayüzde yalnızca örnek veriyle gösteriliyor; arkasında çalışan bir işlev yok.
- **Başlanmadı:** Kod yok.

| Özellik | Durum | Açıklama |
| --- | --- | --- |
| Hesap oluşturma ve giriş yapma | Çalışıyor (backend) | Supabase Auth ile e-posta + şifre kayıt, giriş, çıkış, oturum koruma. Kullanıcı farklı hesaplarla kayıt, giriş ve çıkışı test etti (2026-11-28). Şifre sıfırlama ve profil düzenleme yok |
| Çalışma lobisi oluşturma | Başlanmadı | — |
| Lobilere katılma | Demo | Ana sayfada Orman Kütüphanesi kartı ve "Katıl" butonu var; buton oda ekranı yerine önizleme ekranı açıyor |
| Arkadaş ekleme | Demo | Ana sayfada 3 demo arkadaş ve durumları gösteriliyor; ekleme işlevi yok |
| Grup içi mesajlaşma | Başlanmadı | — |
| Çalışma sayacı | Başlanmadı | — |
| Günlük seri ve kişisel ilerleme | Demo | Haftalık grafik ve 5 günlük seri örnek veridir; gerçek hesaplama yok |

### Backend ile Çalışan İşlevler (Supabase Auth)

| İşlev | Not |
| --- | --- |
| Kayıt | Görünen ad, e-posta, şifre, şifre tekrar; Türkçe doğrulama. Kayıttan sonra doğrudan ana sayfa açılır |
| Giriş / çıkış | E-posta + şifre; çıkış yalnızca bu cihazdaki oturumu kapatır |
| Oturum koruma | Sayfa yenilenince oturum devam eder; oturum yoksa ana sayfa açılmaz |
| Kullanıcı adı ve avatar | Selamlamada ve profil menüsünde gerçek görünen ad; avatarda baş harfler |

### Frontend'de Gerçekten Çalışan İşlevler (yerel, backend yok)

| İşlev | Not |
| --- | --- |
| Menüyle bölümler arası geçiş | Ana Sayfa dışındaki bölümler önizleme ekranı açar |
| Bugünkü hedefleri ekleme ve tamamlandı olarak işaretleme | Boş başlar; sayfa yenilenince veya kullanıcı değişince silinir (veritabanına bağlı değil; hesap değişiminde silinmesi kullanıcı tarafından doğrulandı) |
| Arama | Yalnızca demo oda ve arkadaş adlarında arar, sonuca tıklayınca ilgili bölüme geçer |
| Hızlı işlemler | "Hedef Belirle" hedef alanına odaklanır; diğerleri önizleme ekranlarına gider |
| Saate göre selamlama | Günaydın / İyi günler / İyi akşamlar |
| Responsive düzen | Masaüstü, tablet ve mobil; mobilde menü üstte ve yatay kaydırmalı |

### Yalnızca Demo Olarak Gösterilenler

- Orman Kütüphanesi katılımcı sayısı (8, demo katılımcı listesinden sayılıyor)
- Arkadaşların çalışma durumları ve süreleri
- Bu Haftaki Gelişim grafiği ve toplam süre
- Çalışma serisi
- Bildirim butonu (devre dışı, "henüz kullanılamıyor" etiketli)

### İleride Değerlendirilebilecek Fikirler (karar verilmedi)

- 2D sanal çalışma odaları
- Dinamik avatarlar
- Gerçek zamanlı kullanıcı takibi
- Odaklanma sayacı (çalışma sayacıyla ilişkisi henüz netleşmedi)

## Sayfalar

Menü öğeleri `DESIGN.md` ve onaylı referans görselden alınmıştır.

| Sayfa | Durum |
| --- | --- |
| Giriş / Kayıt | Uygulandı (`src/features/auth/AuthPage.jsx`). Oturum yoksa açılan tek ekran |
| Ana Sayfa | Uygulandı (`src/pages/HomePage.jsx`). Selamlama, mesaj kartı, Bugünkü Odak, Orman Kütüphanesi, hızlı işlemler, haftalık gelişim, çalışma serisi, arkadaş özeti. |
| Çalışma Odaları | Önizleme ekranı ("Bu bölüm henüz geliştirilmedi") |
| Hedefler | Önizleme ekranı |
| Gelişim | Önizleme ekranı |
| Takvim | Önizleme ekranı |
| Arkadaşlar | Önizleme ekranı |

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
- Çalışma odası ekranının nihai görsel düzeni
- Ana sayfa dışındaki ekranların görsel düzeni
- Kalıcı yönlendirme çözümü (URL tabanlı router kullanılıp kullanılmayacağı)
- Rank, rozet ve karakter sistemi olup olmayacağı
- Supabase veri modeli, tablolar ve RLS politikaları (kullanıcı, lobi, mesaj, arkadaşlık vb.)
- E-posta doğrulamasının ne zaman zorunlu yapılacağı; şifre sıfırlama, profil düzenleme ve hesap silme akışları
- Yaşa uygunluk ve küçük yaştaki kullanıcılar için gizlilik kuralları (DESIGN.md §10)
- Mesajlaşma ve gerçek zamanlı özelliklerin nasıl yapılacağı
- Çalışma sayacının işleyişi (ör. Pomodoro olup olmayacağı)
- Günlük seri ve ilerlemenin nasıl hesaplanacağı
- Durum yönetimi yaklaşımı (şu an yalnızca React state ve bir özel hook)
- Hedeflerin kalıcılığı (localStorage veya backend)
- Test altyapısı (şu an test yok)
