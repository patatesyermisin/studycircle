# StudyCircle

**Birlikte çalış, birlikte geliş.**

### 🔗 Canlı demo: **[studycircle-bice.vercel.app](https://studycircle-bice.vercel.app/)**

### 📊 Sunum: **[PDF](presentation/StudyCircle_Gorsel_Sunum.pdf)** · **[PowerPoint (PPTX)](presentation/StudyCircle_Gorsel_Sunum.pptx)**

Hesap oluşturup hemen kullanabilirsiniz (e-posta doğrulaması prototipte kapalıdır). Lobi, sohbet ve arkadaşlık özelliklerini denemek için iki farklı tarayıcıda iki hesap açmanızı öneririz.

| | |
| --- | --- |
| Canlı uygulama | https://studycircle-bice.vercel.app/ |
| Hackathon reposu | https://github.com/ODTU-KALTEV/batuhan-mutlu |
| Geliştirme reposu | https://github.com/patatesyermisin/studycircle |
| Sunum | [PDF](presentation/StudyCircle_Gorsel_Sunum.pdf) · [PPTX](presentation/StudyCircle_Gorsel_Sunum.pptx) |

---

## Proje hakkında

### Projenin amacı

StudyCircle, küçük yaşlardan itibaren çalışma alışkanlığı kazanılmasını desteklemek, bu alışkanlığın eğitim hayatı boyunca sürdürülmesine yardımcı olmak ve ilerleyen yaşlarda uluslararası akademik ve mesleki bağlantılar kurulmasını sağlamak amacıyla geliştirilen bir eğitim platformudur.

Öğrencilerin yalnız çalışmak yerine arkadaşlarıyla birlikte çalışabildiği, birbirlerinden motivasyon alabildiği, kendi hedeflerini belirleyebildiği ve gelişimlerini takip edebildiği dijital bir çalışma ortamı sunar.

Üniversite ve kariyer döneminde ise kullanıcıların farklı ülkelerden, üniversitelerden ve sektörlerden insanlarla ortak ilgi alanları üzerinden tanışmasını ve birlikte öğrenmesini hedefler.

StudyCircle'ın temel vizyonu yalnızca ders çalışmayı kolaylaştırmak değil, sürdürülebilir bir çalışma alışkanlığı ve uluslararası bir öğrenme topluluğu oluşturmaktır.

Proje, Eğitim Teknolojileri Hackathonu için geliştirilmiştir.

### Çözdüğü problem

Evde tek başına çalışan öğrenciler çoğu zaman motivasyon, düzen ve süreklilik sorunu yaşar: çalışmaya başlamak zordur, dikkat kolay dağılır ve ne kadar çalışıldığı görünmez. Kütüphanede başkalarıyla aynı ortamda çalışmanın sağladığı "birlikte çalışma" etkisi uzaktan çalışırken kaybolur.

### Çözüm

StudyCircle bu etkiyi çevrim içi ortama taşır:

- Öğrenciler **çalışma odalarında** buluşur, herkes kendi sayacını başlatır ve diğerlerinin çalıştığını canlı görür.
- **Gerçek çalışma süreleri, günlük seri ve hedefler** düzenli çalışma alışkanlığını görünür ve ölçülebilir hâle getirir.
- **Arkadaşlık, mesajlaşma ve global lobi araması** öğrencilerin kendilerine uygun çalışma ortamını ve çalışma arkadaşlarını bulmasını sağlar: aynı dili konuşan, aynı dersi çalışan veya aynı üniversiteden kişiler.

## Özellikler

**Çalışma odaları**
- Herkese açık veya davet kodlu özel lobiler (2–20 kişi), çalışma dili ve en fazla 3 konu etiketi
- Kişisel çalışma/mola sayacı; katılımcıların durumu ve süreleri canlı (Realtime)
- Lobi sohbeti ve soru fotoğrafı paylaşımı
- Süreler yalnızca sunucu zaman damgalarından hesaplanır; bağlantısı kopan oturum otomatik kapanır

**Global lobi araması**
- Lobi adı, konu ve kısaltmalarla arama (ör. "CNG", "EEE", "Calculus", "ODTÜ")
- Çalışma dili, katılımcı ülkesi, üniversite, şirket, rol, eğitim seviyesi, sınıf, konu ve boş kapasite filtreleri
- Lobiye katılmadan görülen katılımcı dağılımları (ülke, rol, üniversite…), gizlilik kurallarına uygun

**Gelişim ve hedefler**
- Gerçek verilerden bugün, hafta, ay ve toplam çalışma süresi (molalar hariç)
- Günlük seri: günde en az 10 dakika odaklanınca seri devam eder
- Hedefler sayfası (tarihli hedef, düzenleme, filtreler), aylık takvim (çalışma yoğunluğu, seri günleri) ve Gelişim grafikleri

**Sosyal**
- Profil: avatar veya fotoğraf, ülke, biyografi, roller, eğitim, iş ve diller; bölüm bazında paylaşım ayarı (varsayılan gizli)
- Üniversite (300 kurum) ve bölüm katalogları; kısaltmalarla eşleşme (ODTÜ = METU)
- Arkadaşlık istekleri, arkadaşların çalışma durumu, birebir mesajlaşma ve lobi daveti
- Engelleme ve şikâyet

## Teknolojiler

- **Frontend:** React 19, Vite 8, JavaScript, düz CSS (Sage & Wood tasarım dili), ESLint
- **Backend:** Supabase — Auth, PostgreSQL (RLS + `security definer` RPC'ler), Realtime (özel kanallar), Storage (özel bucket'lar), `pg_cron`
- **Yayın:** Vercel
- Ek UI veya grafik kütüphanesi yok; grafikler, takvim ve seçim bileşenleri projeye özgü

### Güvenlik yaklaşımı

- Tüm tablolarda Row Level Security açık; anonim erişim yok, izinler açıkça tanımlı.
- Yazma işlemleri sunucudaki RPC'lerle yapılır; kapasite, süre, gizlilik ve hız sınırları sunucuda uygulanır.
- Frontend yalnızca Supabase **publishable** anahtarını kullanır; gizli anahtar istemciye konmaz.
- Gizlenen profil bilgileri ve istatistikler API yanıtlarına hiç konmaz (yalnızca arayüzde saklanmaz).
- Realtime sinyalleri içerik taşımaz; veriler yetki kontrollü RPC'lerle okunur.

## Kurulum (yerelde çalıştırma)

Gereksinimler: [Node.js](https://nodejs.org/) 20+ ve bir [Supabase](https://supabase.com/) projesi.

```bash
git clone https://github.com/patatesyermisin/studycircle.git
cd studycircle
npm install
```

1. `.env.example` dosyasını `.env.local` adıyla kopyalayın ve Supabase panelindeki **Project URL** ile **Publishable key** değerlerini yazın. Gizli (secret / service_role) anahtarı kullanmayın.
2. Supabase panelinde **Database → Extensions** bölümünden `pg_cron` eklentisini etkinleştirin.
3. `supabase/migrations/` klasöründeki SQL dosyalarını **dosya adı sırasıyla** Supabase SQL Editor'da çalıştırın (tablolar, RLS, RPC'ler, Storage bucket'ları ve zamanlanmış temizlik işleri bu dosyalarla kurulur).
4. **Realtime → Settings** bölümünde "Allow public access" seçeneğini kapalı tutun (uygulama özel kanallar kullanır).
5. Geliştirme sunucusunu başlatın:

```bash
npm run dev
```

Ardından terminalde gösterilen adresi (genellikle `http://localhost:5173`) açın.

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | Yayın derlemesi (`dist/`) |
| `npm run preview` | Derlemeyi yerelde önizleme |
| `npm run lint` | ESLint kontrolü |

## Proje yapısı

```
src/
├── components/   Ortak bileşenler (kart, avatar, ikonlar, seçim listesi, bilgi ikonu)
├── features/     Ekrana özgü bileşenler (lobiler, profil, mesajlar, istatistikler, hedefler…)
├── hooks/        Veri ve durum hook'ları
├── lib/          Supabase API katmanı, kataloglar, yardımcılar
└── pages/        Menüden açılan sayfalar
supabase/migrations/   Veritabanı şeması, güvenlik kuralları ve RPC'ler
```

Ayrıntılı teknik kararlar `PROJECT_CONTEXT.md`, tasarım rehberi `DESIGN.md`, geliştirme geçmişi ve testler `PROGRESS.md` dosyalarındadır.

## Bilinen prototip sınırlamaları

StudyCircle bir hackathon prototipidir. Gerçek kullanıcılara geniş ölçekte açılmadan önce şunlar tamamlanmalıdır:

- **E-posta doğrulaması kapalı;** şifre sıfırlama ve hesap silme yok.
- **Yaş doğrulaması yok.** Ortaokul/lise kullanıcıları için okul ve sınıf bilgisi korumacı kurallarla sınırlandırılmıştır, ancak bu bir yaş doğrulaması değildir.
- **Moderasyon yok:** şikâyetler kaydedilir ama inceleme paneli yoktur; fotoğraf ve metinler otomatik denetlenmez; lobi sohbeti mesajları şikâyet edilemez.
- Süresi dolan sohbet fotoğrafları erişime kapanır, ancak Storage'dan fiziksel olarak silinmez (sunucu işi gerekir).
- Temel profil bilgileri (ad, kullanıcı adı, ülke, biyografi, avatar) giriş yapmış tüm kullanıcılara açıktır.
- Lobi dağılımlarındaki küçük grup kuralı (en az 3 üye ve aynı değerde en az 2 kişi) tam anonimlik sağlamaz.
- 150 saniyeden uzun bağlantı kesintisinde (uyku, dondurulmuş sekme) kesinti süresi çalışmaya sayılmaz.
- Üniversite, bölüm ve konu katalogları başlangıç listeleridir; eksiksiz veya resmî değildir.
- Ayrı bir router yok (görünüm durumu URL'de tutulmaz); kod bölme yapılmadığı için JS paketi ~690 kB'tır.

## İş modeli ve gelecek vizyonu

> Bu bölümdeki maddeler **mevcut özellikler değildir**; StudyCircle'ın ilerleyen aşamalarda geliştirilmesi hedeflenen planlarıdır.

**İş modeli**
- Çocuklar ve öğrenciler için ücretsiz temel eğitim özellikleri
- İsteğe bağlı bireysel premium abonelik
- Üniversiteler ve şirketler için kurumsal lisanslar
- Profesyonel eğitim ve sertifika programlarından komisyon geliri

**Gelecek vizyonu**
- Dünya Çalışma Ormanı haritası
- Uluslararası üniversite ve şirket iş birlikleri
- Profesyonel eğitimler ve sertifika programları
- Çalışma alışkanlığını destekleyen ödül sistemi
