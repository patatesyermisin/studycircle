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
| JavaScript, CSS | — |
| Git ve GitHub | — |

Geliştirme ortamında Node.js v24.20.0 kullanılıyor.

### Planlanan (henüz kurulmadı)

- **Supabase:** Planlanıyor. Hangi amaçlarla kullanılacağı (kimlik doğrulama, veritabanı, gerçek zamanlı özellikler vb.) henüz kesinleşmedi.
- **Vercel:** Yayınlama (deploy) için planlanıyor.

## Planlanan Temel Özellikler

Durum etiketleri:

- **Çalışıyor (yerel):** Arayüzde gerçekten çalışıyor, ancak veri yalnızca tarayıcı belleğinde; kalıcılık ve backend yok.
- **Demo:** Arayüzde yalnızca örnek veriyle gösteriliyor; arkasında çalışan bir işlev yok.
- **Başlanmadı:** Kod yok.

| Özellik | Durum | Açıklama |
| --- | --- | --- |
| Hesap oluşturma ve giriş yapma | Başlanmadı | Kullanıcı adı (Defne) demo veridir; hesap sistemi yok |
| Çalışma lobisi oluşturma | Başlanmadı | — |
| Lobilere katılma | Demo | Ana sayfada Orman Kütüphanesi kartı ve "Katıl" butonu var; buton oda ekranı yerine önizleme ekranı açıyor |
| Arkadaş ekleme | Demo | Ana sayfada 3 demo arkadaş ve durumları gösteriliyor; ekleme işlevi yok |
| Grup içi mesajlaşma | Başlanmadı | — |
| Çalışma sayacı | Başlanmadı | — |
| Günlük seri ve kişisel ilerleme | Demo | Haftalık grafik ve 5 günlük seri örnek veridir; gerçek hesaplama yok |

### Frontend'de Gerçekten Çalışan İşlevler (yerel, backend yok)

| İşlev | Not |
| --- | --- |
| Menüyle bölümler arası geçiş | Ana Sayfa dışındaki bölümler önizleme ekranı açar |
| Bugünkü hedefleri ekleme ve tamamlandı olarak işaretleme | Sayfa yenilenince demo hedeflere döner |
| Arama | Yalnızca demo oda ve arkadaş adlarında arar, sonuca tıklayınca ilgili bölüme geçer |
| Hızlı işlemler | "Hedef Belirle" hedef alanına odaklanır; diğerleri önizleme ekranlarına gider |
| Saate göre selamlama | Günaydın / İyi günler / İyi akşamlar |
| Responsive düzen | Masaüstü, tablet ve mobil; mobilde menü üstte ve yatay kaydırmalı |

### Yalnızca Demo Olarak Gösterilenler

- Kullanıcı profili (ad ve baş harfli avatar)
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
| Ana Sayfa | Uygulandı (`src/pages/HomePage.jsx`). Selamlama, mesaj kartı, Bugünkü Odak, Orman Kütüphanesi, hızlı işlemler, haftalık gelişim, çalışma serisi, arkadaş özeti. |
| Çalışma Odaları | Önizleme ekranı ("Bu bölüm henüz geliştirilmedi") |
| Hedefler | Önizleme ekranı |
| Gelişim | Önizleme ekranı |
| Takvim | Önizleme ekranı |
| Arkadaşlar | Önizleme ekranı |

Önceki geçici karşılama ekranı ("Çalışmaya Başla") kaldırıldı; yerini ana sayfa aldı. Kayıt/giriş ekranı yok.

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
- Supabase'in kapsamı ve veri modeli (kullanıcı, lobi, mesaj, arkadaşlık vb.)
- Kimlik doğrulama yöntemi
- Mesajlaşma ve gerçek zamanlı özelliklerin nasıl yapılacağı
- Çalışma sayacının işleyişi (ör. Pomodoro olup olmayacağı)
- Günlük seri ve ilerlemenin nasıl hesaplanacağı
- Durum yönetimi yaklaşımı (şu an yalnızca React state ve bir özel hook)
- Hedeflerin kalıcılığı (localStorage veya backend)
- Test altyapısı (şu an test yok)
