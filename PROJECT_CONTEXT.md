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

| Özellik | Durum |
| --- | --- |
| Hesap oluşturma ve giriş yapma | Planlandı, başlanmadı |
| Çalışma lobisi oluşturma | Planlandı, başlanmadı |
| Lobilere katılma | Planlandı, başlanmadı |
| Arkadaş ekleme | Planlandı, başlanmadı |
| Grup içi mesajlaşma | Planlandı, başlanmadı |
| Çalışma sayacı | Planlandı, başlanmadı |
| Günlük seri ve kişisel ilerleme | Planlandı, başlanmadı |

### İleride Değerlendirilebilecek Fikirler (karar verilmedi)

- 2D sanal çalışma odaları
- Dinamik avatarlar
- Gerçek zamanlı kullanıcı takibi
- Odaklanma sayacı (çalışma sayacıyla ilişkisi henüz netleşmedi)

## Sayfalar

| Sayfa | Durum |
| --- | --- |
| Geçici karşılama ekranı (`App.jsx`) | Var. Başlık, slogan, açıklama ve "Çalışmaya Başla" butonu içerir. Butonun işlevi yok. |

Diğer sayfaların listesi ve sayfalar arası yönlendirme yapısı henüz belirlenmedi.

## Tasarım ve Teknik Kararlar

| Tarih | Karar |
| --- | --- |
| 2026-11-28 | Proje React + Vite + JavaScript ile başlatıldı; TypeScript kullanılmıyor. |
| 2026-11-28 | Stil için düz CSS kullanılıyor; renkler `src/index.css` içinde CSS değişkenleri olarak tanımlı. |
| 2026-11-28 | Vite şablon içeriği, görselleri ve favicon kaldırıldı. Favicon yerine `index.html` içinde boş ikon (`data:,`) kullanılıyor; amaç tarayıcının 404 hatası vermesini önlemek. |
| 2026-11-28 | Sabit genişlikli `#root` düzeni kaldırıldı; responsive temel (max-width, `clamp()`, en az 320px) kuruldu. |
| 2026-11-28 | Sayfa dili `tr`, başlık `StudyCircle` olarak ayarlandı. |

### Geçici Görsel Tasarım

Aşağıdakiler **geçicidir, nihai tasarım değildir:**

- Arka plan: krem `#faf6ec`
- Ana renk: koyu yeşil `#1f4d3a` (hover: `#163a2b`)
- Metin: `#2f3b33`
- Yazı tipi: sistem yazı tipi (`system-ui`)

## Henüz Karar Verilmemiş Konular

- Nihai görsel tasarım (renkler, yazı tipi, logo, favicon)
- Sayfa listesi ve yönlendirme (router) çözümü
- Supabase'in kapsamı ve veri modeli (kullanıcı, lobi, mesaj, arkadaşlık vb.)
- Kimlik doğrulama yöntemi
- Mesajlaşma ve gerçek zamanlı özelliklerin nasıl yapılacağı
- Çalışma sayacının işleyişi (ör. Pomodoro olup olmayacağı)
- Günlük seri ve ilerlemenin nasıl hesaplanacağı
- `src/` altındaki boş klasörlerin kullanım amaçları
- Durum yönetimi yaklaşımı
- Test altyapısı (şu an test yok)
