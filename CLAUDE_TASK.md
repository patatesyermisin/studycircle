# Claude Code görev metni — StudyCircle frontend, ilk tasarım uygulaması

Aşağıdaki metni Claude Code terminal oturumuna gönder. Öncesinde `DESIGN.md` ve `docs/design/dashboard-reference.png` dosyalarının proje kökünde doğru konumda olduğundan emin ol.

---

StudyCircle projemizin frontend tasarımını mevcut kod tabanında uygulamaya başlamanı istiyorum. Proje React + JavaScript + Vite kullanıyor. Windows üzerinde VS Code terminalinden Claude Code kullanıyoruz. Proje kökü `D:\Hackathon\studycircle`. Şu an geçici karşılama ekranı ve temel klasör yapısı var. Backend kurulmadı.

## 1. Önce projeyi incele, sonra değiştir

- Mevcut `CLAUDE.md`, `PROJECT_CONTEXT.md`, `PROGRESS.md` ve yeni `DESIGN.md` dosyalarını tam olarak oku. `docs/design/dashboard-reference.png` görselini doğrudan incele (görsel okuma desteklenmiyorsa DESIGN.md bölüm 6'daki çözümlemeyi esas al, bunu belirt). Son kullanıcı onaylı ana sayfa referansı budur. Diğer erken konseptleri esas alma.
- `git status --short`, mevcut dizin yapısı, `package.json`, Vite/ESLint yapılandırması, entry point, mevcut React/CSS dosyaları ve yerel asset'leri incele. Kullanıcının yaptığı mevcut değişiklikleri koru. Mevcut scripts/bağımlılıkları esas al. Mevcut dosyaların gerçek durumunu varsayma.
- Çelişki, eksik referans ya da kapsamı etkileyen belirsizlik varsa bildir. Geri alınabilir prototip ayrıntılarında DESIGN.md'deki önerileri kullan ve kararı kaydet; açık bir ürün/marka kararını kesinleştirme. Proje kurallarına aykırı büyük değişiklik veya yeni paket gerektiriyorsa önceden onay iste.
- Önce kısa bir uygulama planı ve etkilenecek dosyaları bildir; engel veya onay gerektiren değişiklik yoksa planı uygulamaya geç. Yalnızca plan verip bırakma. Bu görev backend veya tüm vizyonu bir kerede bitirmek değildir.

## 2. Kapsam ve görsel hedef

Önemli bir sorunu basit çöz: öğrencinin akranlarını çalışırken görmesi, çalışma odasına katılması, kendi hedefini ve gelişimini takip etmesi. StudyCircle her yaştan öğrenciye hitap eder; bir oyun değildir. Profesyonel ama sıcak ana sayfa, atmosferik ama teknik olarak sade çalışma odası. Orman metaforu: her öğrenci bir ağaç, birlikte çalışan öğrenciler bir orman. Bunu marka dili ve illüstrasyonlarla ver; gerçek bir oyun dünyası oluşturma.

`DESIGN.md` içindeki onaylanmış kararları önceliklendir. Açık renklerin büyük çoğunluğunu saf beyaz yapma. Sage & Wood paletini merkezi CSS custom properties ile kullan: `#A8BBA0`, `#D3DFC9`, `#547451`, `#A08060`, `#E5DCCB`, `#293B2D`. Referanstaki krem yüzeylerin bir kısmını pastel yeşille dengele. Metin kontrastını koru. Yumuşak köşeli kartlar, düzenli bento hiyerarşisi, olgun tipografi, tutarlı ikonlar ve kontrollü orman görselleri. Koyu orman yeşili menü; büyük manzara karşılama kartı; ahşap detayları. Gereksiz blur, ışık efektleri, maskotlar, ağır dekor, yoğun gradient ve oyun HUD'ları yok.

Onaylı görseli siteye ekran görüntüsü olarak yerleştirme. Gerçek HTML/CSS/React ile kur. Projede onaylı bağımsız illüstrasyon yoksa özgün, basit yerel SVG/yer tutucu üret ve daha sonra değiştirilebilir yap. Harici görseli hotlink etme, lisanssız görsel indirme, dış görsel API kullanma. Eksik varlıkları PROGRESS.md'de belirt.

## 3. Uygulama sırası

### A. Temel uygulama kabuğu ve ana sayfa (birincil teslim)

Mevcut entry point'i koruyarak geçici karşılama içeriğini StudyCircle ana sayfasına dönüştür. Mevcut mimariye uygun tekrar kullanılabilir bileşenler oluştur. Sol navigasyon (Ana Sayfa, Çalışma Odaları, Hedefler, Gelişim, Takvim, Arkadaşlar), üst arama/bildirim/profil alanı, orta ve sağ kartların yerleşimi son referansa benzesin. Navigasyon aktif durumu, erişilebilir isimler ve responsive davranış olsun.

- Selamlama, orman/vadi illüstrasyonlu banner ve kısa teşvik edici mesaj.
- Bugünkü Odak kartında yerel hedefler ve tamamlanma durumu.
- Orman Kütüphanesi kartı: isim, görsel, temsili katılımcı sayısı ve çalışan Katıl butonu.
- Çalışma Odasına Katıl, Hedef Belirle, Planını Gör hızlı aksiyonları. İlki oda listesi/oda, ikincisi hedef formu, üçüncüsü yerel plan önizlemesi veya açıkça kapsam dışı durum. Kullanıcıyı boş bir aksiyona yönlendirme.
- Bu Haftaki Gelişim: yedi günlük grafik ve metinsel özet; Çalışma Serin: küçük filiz illüstrasyonu ve örnek değer. Bunların gerçek veri olmadığını anlaşılır bir demo etiketiyle göster. Rank/level yazısı referansta bulunmasına rağmen rank kodlama.
- Arkadaşların özeti: dairesel profil yer tutucuları, demo adlar ve çalışma durumları. Uygun demo oda için katılma geçişi olabilir; gerçek mesaj/arkadaşlık veya bildirim gönderme izlenimi verme.
- Üst bar araması yalnızca yerel oda/arkadaş verisinde çalışabilir. Gerçek bildirim, profil düzenleme ve hesabı bu fazda bağlama. Kapsam dışı kontrolleri açıkça devre dışı/önizleme yap veya kaldır.

### B. Çalışma odası listesi ve tek oda prototipi

Oda tasarımı nihai olarak onaylanmadı; DESIGN.md bölüm 7'nin düşük maliyetli prototipini uygula ve kullanıcıya görsel onay için sunulacak geçici ekran olduğunu PROGRESS.md'ye yaz.

Bir Orman Kütüphanesi yeterli. Sabit illüstrasyon/arka plan; oda adı ve demo katılımcı sayısı; ayrı kişisel sayaç ve hedef alanı; CSS Grid ile bağımsız katılımcı kartları. WhatsApp benzeri uzun bir listeyi oda deneyiminin ana yerleşimi yapma. Dairesel profil görseli/yer tutucu ve durum metni kullan; rank, özelleştirilebilir karakterler, masaya oturma veya 3D/oyun motoru yok. Katılımcı sayısını veri dizisinden türet; kararlı id'lerle render et. Yerel katıl/ayrıl etkileşimi ve gerekirse açıkça demo olarak işaretlenmiş katılımcı ekle/çıkar test kontrolü ile dinamik yapıyı göster. Bu gerçek çevrimiçi oda değildir.

Kişisel 25 dakikalık demo sayacı için başlat, duraklat, sürdür ve sıfırla çalışsın; sıfırın altına düşmesin. Timer cleanup ve çift interval hatalarını önle, timestamp temelli kalan süre hesabı tercih et. Mola kuralları kesinleşmedi; zorunlu Pomodoro döngüsü veya ortak saat oluşturma. Odadan ayrılırken sayaç durdurma/temizleme önerisini geri alınabilir geçici karar olarak kaydet. Hedef yazma/düzenleme ile odaklanma akışını tamamla. Ses/tam ekran işlevi onaylı varlık ve gerçek etkileşim yoksa zorunlu değil.

### C. Yardımcı ekranlar ve etkileşimler

Ana sayfa ve oda prototipi tamamlandıktan sonra mevcut yapı ve süre uygunsa Hedefler, Gelişim, Takvim/Plan ve Arkadaşlar için basit, tutarlı demo section veya görünümleri oluştur. Tüm menü öğeleri ya anlamlı bir görünüm açsın ya da açıkça kapsam dışı belirtilsin. Hedef ekle/işaretle/düzenle/sil, ana sayfa ile aynı yerel state'i paylaşsın. Gelişim sayıları demo olarak kalsın; gerçek streak, rank ve verimlilik ölçümü uydurma. Takvim ve profilin nihai tasarımı onaylanmadı. Gerçek sohbet, arkadaş isteği, öğretmen paneli ve global konum toplama yapma. Yardımcı ekranlar ana deneyimin önüne geçmesin.

## 4. Mimari ve entegrasyon sınırı

- React + JavaScript + Vite, mevcut CSS ve dosya yaklaşımı. TypeScript'e geçme, yeni framework/oyun motoru ekleme, gereksiz refactor yapma. Mevcut router varsa kullan; yoksa mevcut yapıya en az müdahale eden frontend görünüm geçişi yap. Yeni paket gerekirse önce onay al. npm lockfile ve mevcut config'i koru.
- Tasarım token'larını merkezileştir; ortak kart/buton/menü/participant/timer bileşenleri, sayfa bileşenleri ve demo data/servis sınırı kur. Mevcut klasör düzenine uy; DESIGN.md'deki örnek isimler emredilmiş klasör yapısı değil.
- Kurgu kullanıcılar, odalar, katılımcılar, hedefler, oturumlar ve arkadaşlık durumları UI'dan ayrılmış veri modülünde olsun. Gelecekte gerçek veri kaynağı eklendiğinde JSX yeniden yazılmasın. Stable id'ler, açık alan isimleri, yerel state, gerektiğinde provider/hook kullan. Gereksiz global state kütüphanesi veya karmaşık soyutlama yok.
- Supabase Auth, Realtime Presence/lobiler, arkadaşlık ve çalışma geçmişi daha sonra bağlanabilecek şekilde veri erişimini ayır. Şu an Supabase paketi, client, env, SQL, RLS, migration, gerçek API, fake API endpoint, websocket, Vercel deployment veya OAuth oluşturma. Backend çalışıyormuş gibi göstermeme. Yerel storage kullanırsan sadece demo hedef/tercih gibi hassas olmayan veriler; kararını ve sınırlamalarını belirt.
- Kullanıcıların bir kısmı çocuk olabilir. Gerçek kişisel veriler, yaş/okul/şehir/konum, fotoğraf yükleme, kamera/mikrofon izni veya mesaj sistemi bu fazda yok. Demo veri gerçek kişi iddiası içermesin.

## 5. Responsive, erişilebilirlik ve kalite

Masaüstünde referansın görsel hiyerarşisi korunsun; 1280/1440, 768 ve 360/390 px benzeri boyutlarda kartlar düzenli akmalı, yatay taşma olmamalı. Uzun Türkçe kullanıcı adları ve hedefler test edilsin. Semantik HTML, klavye erişimi, görünür focus, ikon butonlarında erişilebilir etiket, durumlarda metin+renk, form label, anlamlı alt metin. Normal metinde 4,5:1 kontrast hedefle. Grafik için metinsel açıklama; animasyon varsa `prefers-reduced-motion` desteği. Görsellerin yüklenmediği durumda layout bozulmasın. Responsive ölçüler ve font kesinleşmiş tasarım kararı olarak kaydedilmesin.

## 6. Test et ve raporla

1. Gerçek `package.json` script'lerini kontrol et; mevcut lint/build/test komutlarını çalıştır (`npm run lint`, `npm run build` varsa). Hataları gider; var olan ve ilgisiz hata varsa ayır. Test altyapısı yoksa bunu belirt; gereksiz test paketi yükleme.
2. Dev server çalıştırılabiliyorsa arayüzü incele. Tarayıcı erişimin varsa masaüstü ve mobilde kontrol et; yoksa manuel kullanıcı kontrolü gereken senaryoları açıkça listele, görsel testi geçtiğini söyleme. Konsol hataları, boş ekran, taşma ve tıklama akışlarını kontrol et.
3. Ana sayfa → oda → başlat/duraklat/sürdür/sıfırla → ayrıl → ana sayfa; hedef ekle/tamamla; farklı katılımcı sayıları; boş oda/uzun adlar; responsive navigasyon. Yapılmayan testleri yapıldı gösterme.
4. `git diff`/`git status` ile değişiklikleri gözden geçir. Kullanıcının çalışma ağacını temizleme, dosyaları geri alma, `git reset --hard`, commit, push veya deployment yapma; kullanıcı ayrıca isterse değerlendirilir.
5. `PROGRESS.md` dosyasına gerçekten uygulanan özellikleri, demo/gerçek ayrımını, çalıştırılan testleri ve sonuçlarını, eksik asset'leri, açık tasarım kararlarını, sonraki işleri ekle. `CLAUDE.md` ve `PROJECT_CONTEXT.md` içeriğini kendiliğinden yeniden yazma; `DESIGN.md`'deki açık kararları onaylanmışa çevirmeme. Gerekirse önerilen değişiklikleri ayrıca raporla.

## 7. Son yanıt formatı

Türkçe, kısa ama somut rapor ver: değişen dosyalar ve amaçları; hangi akışlar çalışıyor; test komutları ve gerçek sonuçları; yapılmayan/ertelenen işler; eksik görsel varlıklar ve benim onaylamam gereken oda/tasarım ayrıntıları; uygulamayı VS Code terminalinden nasıl açacağım (mevcut npm script'ine göre). Büyük mimari değişiklik veya harici işlem yapmadığını belirt. Amacımız şu an çalışan ve değerlendirilebilir bir frontend, tamamlanmış backend değil.

---
