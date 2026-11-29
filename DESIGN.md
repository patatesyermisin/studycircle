# StudyCircle — Tasarım ve kullanıcı deneyimi rehberi

**Durum:** Onaylanan ana arayüz yönü + açık tasarım kararları + frontend uygulama önerileri  
**Tarih:** 28 Kasım 2026  
**Kapsam:** React + JavaScript + Vite web uygulaması; bu aşamada backend yok.

> Bu dosya tasarım için başvuru kaynağıdır. Bir fikir ile onaylanmış kararı birbirine karıştırma. `CLAUDE.md` (proje çalışma kuralları), `PROJECT_CONTEXT.md` (ürün/teknik bağlam) ve `PROGRESS.md` (gerçek uygulama durumu) ile birlikte okunmalıdır. Mevcut dosyaların içeriği bu doküman hazırlanırken erişilebilir değildi; çelişki varsa kullanıcıya bildir, sessizce üzerine yazma.

## 1. Ürün amacı ve tasarımın görevi

StudyCircle, öğrencilerin çevrimiçi bir sosyal kütüphanede birlikte ders çalışmasına, akranlarından aldıkları motivasyonu zamanla kendi çalışma alışkanlıklarına ve iç motivasyonlarına dönüştürmesine yardımcı olmayı hedefler. Problem, ders çalışmaya başlama ve düzeni sürdürme konusundaki motivasyon eksikliğidir. Öz motivasyon, öz düzenleme, özgüven, öğrenme motivasyonu, süreklilik ve akran desteği ön plandadır.

Hedef kitle yalnızca küçük çocuklar değildir: ilkokul ve ortaokuldan lise ve üniversiteye, hatta çalışma alışkanlığını ileriki yaşlarında sürdürmek isteyen kişilere uzanır. Üniversite öğrencisi uygulamayı açınca çocuk oyununa girmiş gibi hissetmemelidir. Küçük öğrenciler için de erişilebilir, sıcak ve anlaşılır olmalıdır. Gerçek hayatta kitapla veya başka bir cihazda çalışırken sanal kütüphaneye bağlı kalmak mümkün olmalıdır.

Jüri notlarındaki «önemli bir sorunu basit çözmek», sadelik, öz ve esas, öz motivasyon ve öz düzenleme yaklaşımı önceliklidir. Görsel öğeler temel probleme hizmet etmeli; uygulamada kalma süresi veya bağımlılık başlı başına başarı ölçütü yapılmamalıdır. Önerilen motivasyon döngüsü: akranların çalıştığını görme → odaya katılma → küçük kişisel hedef belirleme → odaklanma → kendi ilerlemesini fark etme → giderek bağımsız çalışma alışkanlığı. Bu, bir tasarım hipotezidir; ölçülmüş psikolojik etki değildir.

Ana fikirde sınıf/okul grupları, farklı yerlerden konu bazlı gruplar, arkadaşlıklar, soru sorma/sohbet, öğretmen ile öğrenci çalışma grupları ve profil serileri yer alır. Bunlar uzun vadeli ürün vizyonudur; bu ilk frontend görevinde hepsi gerçek çalışan servis olarak istenmez.

## 2. Karar statüleri ve görsel referans

- **ONAYLANDI:** Kullanıcı tarafından açıkça beğenilen veya seçilen tasarım yönü.
- **ÖNERİ / PROTOTİP:** Konuşmada tartışılan veya bu dokümanda uygulanabilirlik için önerilen ayrıntı; ürün kararı değildir, değişebilir.
- **AÇIK:** Kullanıcının henüz nihai karar vermediği konu. Varsayımı kesin gereksinim gibi uygulama.
- **ERTELENDİ / DIŞARIDA:** Şimdiki aşamada geliştirilmemesi gereken konu.

**ONAYLANDI — birincil ana sayfa referansı:** [`docs/design/dashboard-reference.png`](docs/design/dashboard-reference.png). Kullanıcı bu son görseli açıkça beğendi. Tasarımın hiyerarşisini, sıcaklığını, panel düzenini, doğa görsellerinin kontrollü kullanımını ve olgun görünümünü esas al. Görsel 1672 × 941 boyutlu bir konsepttir; ekran çözünürlüğü gereksinimi veya birebir piksel şartı değildir.

![Onaylanan StudyCircle ana sayfa konsepti](docs/design/dashboard-reference.png)

Referanstaki örnek isimler, süreler, seviye 14, 8 katılımcı, yüzde artışı, beş günlük seri, görevler ve canlı etiketi gerçek kullanıcı verisi veya kesinleşmiş özellikler değildir. Referansın içerdiği seviye yazısı rank sistemini onaylamaz. Referansın kendisini sayfanın arka planı olarak kullanma; bileşenleri HTML/CSS ile yeniden oluştur. Referans içindeki illüstrasyonları kesip üretim varlığı olarak kullanmak zorunlu değildir.

### 2.1 Önceki iterasyonlardan çıkarılan sonuçlar

| Tasarım yaklaşımı | Sonuç |
|---|---|
| Soft Growth (pastel/doğal yeşil, kişisel gelişim) | ONAYLANDI: ana estetik yön |
| Cozy Library (sıcak ahşap, rahat çalışma ortamı) | ONAYLANDI: yardımcı estetik; özellikle çalışma odaları |
| Social Focus (Discord benzeri, koyu mor/sosyal medya hissi) | Reddedildi |
| İlk hibrit öneri | Kullanıcı beğenmedi; son referans onun yerine geçer |
| Beyaz ağırlıklı paneller ve çok soluk yüzeyler | Kullanıcı rahatsız edici ve göz yorucu buldu; yeşil geniş yüzeylerde görünür olmalı |
| Çok koyu, fotogerçekçi, yoğun yeşil/sarı efektli AI taslakları | Atmosfer kısmen beğenildi ama yapay görünüm ve dekorasyon azaltılmalı |
| Aşırı minimalist / steril kurumsal panel | İstenmiyor |
| Çocuksu karakterler, oyun arayüzü, karmaşık sanal dünya | İstenmiyor; yaş kapsayıcılığı ve geliştirme süresi öncelikli |
| WhatsApp benzeri katılımcı listesi | Oda deneyiminin ana sunumu olarak beğenilmedi; küçük arkadaş listesi ile karıştırma |
| Başka bir oyunun rank/çerçeve tasarımını taklit etmek | Vazgeçildi; bağımsız StudyCircle kimliği korunmalı |

Önceden paylaşılan manzaralı bento dashboard örneği: görsel bir karşılama kartı, farklı boyutlarda dengeli paneller, doğal renkler ve modern yerleşim ilhamı. Lo-fi/anime çalışma masası ve pixel-art oda örnekleri: çalışma atmosferi açısından ilham; sanat tarzı veya karakter sistemi olarak nihai seçim yapılmadı. Üçüncü taraf görsellerini lisanssız kopyalama.

## 3. Marka kimliği

**ONAYLANDI — metafor:** Her öğrenci kendi gelişimini sürdüren bir ağaç; farklı sınıflardan, şehirlerden ve ülkelerden birlikte çalışan öğrenciler bir orman. Kökler çalışma alışkanlığı, dallar gelişim ve hedefler olarak anlatılabilir. Herkes kendi hızında büyür; ormana katılmak için başka öğrencilerden daha iyi olmak gerekmez. Orman, mutlaka gerçek zamanlı bir oyun dünyası veya her öğrenci için çizilmiş ağaç anlamına gelmez. Marka dili, odaların atmosferi ve topluluk hissi için kullanılabilir.

**ONAYLANDI — görsel ton:** Profesyonel ama sıcak ana arayüz; çalışma odalarında ve isteğe bağlı kişiselleştirmede daha atmosferik bir deneyim. Oyun değil, oyunlaştırılmış çalışma platformu. Sade fakat karakterli, doğal, rahat, olgun, düzenli; ne kurumsal/steril ne çocuksu. Kütüphane/orman dekorasyonu ölçülü olmalı. Metinler kısa, samimi ve suçluluk üretmeyen bir tonda yazılmalı.

**ÖNERİ / PROTOTİP:** «Herkes kendi yolunda, hepimiz aynı ormanda.»; «Birlikte çalış, kendi köklerini güçlendir.»; İngilizce alternatif «Grow individually. Thrive together.» Nihai slogan seçilmedi. Referanstaki kitap ve yaprak logo fikri beğenilen bütünün parçasıdır; bağımsız logo tasarımı kesinleşmedi. Basit bir yer tutucu kitap/yaprak simgesi kullanılabilir; son logo olarak ilan etme. Global topluluk kartı (öğrenci/şehir/ülke sayısı) önerildi; veri toplama şekli ve arayüzdeki konumu kesinleşmedi. Konum izni gerektirme; bu fazda gerçek ülke/şehir verisi yok.

## 4. Renk sistemi — Sage & Wood

**ONAYLANDI:** A paleti. Yeşil arka plan ve kartlarda bariz görünmeli; kahverengi ahşap ve sıcaklık veren ikincil vurgu; krem dengeleyici. Koyu yeşil metin ve navigasyona ağırlık kazandırır. Saf beyaz geniş yüzeylerden kaçın. Son beğenilen referans daha çok krem kullanır; korunacak olan görsel düzen ve sıcaklık, daha önce seçilmiş yeşil dengesiyle birlikte uygulanmalıdır. Renkler psikolojik etkilerin garanti edildiği anlamına gelmez.

| Rol (önerilen CSS değişkeni) | HEX | Kullanım |
|---|---|---|
| `--color-bg` | `#A8BBA0` | Adaçayı; ana arka plan, yeşil yüzeyler |
| `--color-surface` | `#D3DFC9` | Pastel yeşil; kartlar ve paneller |
| `--color-primary` | `#547451` | Orman yeşili; birincil aksiyonlar, grafik |
| `--color-wood` | `#A08060` | Ahşap kahverengisi; vurgu, illüstrasyon ve detay |
| `--color-cream` | `#E5DCCB` | Sıcak krem; ikincil yüzeyler |
| `--color-text` | `#293B2D` | Koyu yeşil; ana metin, koyu navigasyon için aday |

Öneri: önceki kaba görsel dağılım %40 adaçayı, %25 pastel yeşil, %15 orman yeşili, %10 kahverengi, %7 krem, %3 koyu yeşil. Bunlar kesin oranlar veya bilimsel optimum değildir. Nihai yüzey dengesi referansa ve okunabilirliğe göre ayarlanabilir. Yeni renk tonu gerekiyorsa mevcut paletten türet, amacını belgele; yeni bir palet yaratma. Koyu navigasyon, aktif öğede daha açık yeşil; açık yüzeylerde koyu yeşil metin. Kahverengi küçük yazı için varsayılan renk değildir. Renk tek başına durum göstergesi olmasın; durum metni ve gerekirse ikon kullan. Kontrastı doğrula (normal metin en az 4,5:1, büyük metin en az 3:1 hedefi). Açık krem yazının orman yeşilinde küçük metin kontrastını ayrıca kontrol et; gerektiğinde daha koyu yeşil zemin seç. Ekran parlaklığına müdahale etme; göz konforu için kontrast, yazı boyutu ve boşlukları gözet.

## 5. Bileşen dili ve görsel varlıklar

**ONAYLANDI:** Modern okunaklı tipografi, yumuşak köşeli kartlar, tutarlı ikonlar, doğal illüstrasyonlar, dengeli bento yerleşimi, yoğun olmayan dekorasyon. Kesin font ailesi, ölçüler, ikon kütüphanesi ve kırılım değerleri seçilmedi.

**Uygulama önerileri (değiştirilebilir):**
- Mevcut projede font varsa koru; yoksa Türkçe karakterleri destekleyen sistem sans-serif kullan. Hiyerarşi: belirgin selamlama/başlık, orta ağırlık kart başlığı, okunaklı açıklama ve küçük yardımcı metin. Font indirmek zorunlu değil.
- 4/8 px tabanlı boşluk ritmi; kart köşeleri yaklaşık 12–20 px; hafif sınır ve yumuşak gölge. Ana içerik nefes almalı ama gereksiz boşlukla seyrelmemeli. Bu ölçüler kesin tasarım kararı değildir.
- Tek bir tutarlı çizgisel ikon seti; mevcut bağımlılığı kullan veya basit özgün SVG oluştur. İkon tek başına anlaşılmıyorsa etiket/erişilebilir ad ekle. Emojiye bağımlı bir arayüz oluşturma.
- Görsel alanlar: geniş orman/manzara banner'ı; ahşap kitaplık ve pencereli çalışma odası illüstrasyonu; küçük bitki/kitap ayrıntıları. Sofistike 2D editoryal/lo-fi esintili stil; foto-gerçekçilik, büyük yapay ışık efektleri, yoğun bitki kolajları ve maskot bombardımanı yok. Anime/pixel art arasında nihai seçim yok.
- Onaylı bağımsız çizim varlıkları mevcut değilse basit, özgün yerel SVG/placeholder kullan; yerini açıkça belgeleyip daha sonra WebP/PNG ile değiştirilebilir kıl. Kırık görsel, hotlink, uzak font veya zorunlu harici görsel API kullanma. Referans PNG yalnızca rehberdir.
- Animasyon varsa hafif ve kısa; oda içinde dikkat dağıtmasın. `prefers-reduced-motion` desteği önerilir. Video, WebGL, Unity, 3D, canvas tabanlı oyun dünyası, karmaşık karakter animasyonu gerekmez.

## 6. Ana sayfa (onaylı görselin bileşen çözümlemesi)

Ana sayfa bu aşamanın birincil ve en net tanımlanmış ekranıdır. Masaüstünde sol navigasyon, üst araç çubuğu, orta çalışma alanı ve sağ yardımcı alan. CSS Grid/Flexbox ile gerçek, esnek bileşenler; mutlak konumlandırılmış sabit ekran kopyası değil. Sayfa açıldığında ilk mesaj: çalışma oturumuna başlamak ve arkadaşlarla çalışma olanağı.

| Alan | Referanstaki içerik | Uygulama yaklaşımı |
|---|---|---|
| Sol navigasyon | StudyCircle kitap/yaprak simgesi; Ana Sayfa, Çalışma Odaları, Hedefler, Gelişim, Takvim, Arkadaşlar | Koyu orman yeşili, etiketli ikonlar, aktif sayfa belirgin. Tamamen işlevsiz linkler gösterme; mevcut ekran/section veya açıkça önizleme durumu kullan. Alt dekor isteğe bağlı. |
| Üst bar | Oda/arkadaş/içerik arama, bildirim, daire profil | Arama bu fazda yerel oda/arkadaş verisiyle sınırlandırılabilir. Bildirim ve profil alanlarının gerçek servisleri yok; demo olduğunu belirt. Seviye yazısı zorunlu değil. |
| Karşılama | Günaydın Defne; hedeflerine yaklaşma mesajı | Demo isim, saat temelli selamlama isteğe bağlı. Kısa, teşvik edici metin. |
| Manzara kartı | Geniş orman/vadi illüstrasyonu; «Küçük, düzenli adımlar büyük gelişimler getirir.» | Ana görsel odak; metin kontrastı için gerektiğinde koyu degrade. Kütüphane fotoğrafı tüm ekranı kaplamasın. |
| Bugünkü Odak | Matematik tekrarı, İngilizce, proje; işaretlenebilir görevler | Yerel hedef listesi. Tamamlama etkileşimi; gerçek veri yok. |
| Öne çıkan oda | Orman Kütüphanesi, katılım bilgisi, Katıl | Ana CTA; doğrudan oda ekranına geçiş. Demo sayı ve durum açıkça işaretlenmeli. |
| Hızlı aksiyonlar | Çalışma Odasına Katıl, Hedef Belirle, Planını Gör | İlk ikisi çalışma/yerel hedef akışına; üçüncüsü demo plan/sekmesine gider veya kapsam dışı olduğu dürüstçe belirtilir. |
| Bu Haftaki Gelişim | Haftalık çalışma süresi, 7 günlük bar grafiği, değişim oranı | Temsili başlangıç verisi, Pzt–Paz. Yerel oturumlar ekleniyorsa kaynağı ayır; yüzdeleri gerçekmiş gibi gösterme. |
| Çalışma Serin | 5 gün ve küçük filiz | Referansın örnek serisi; gerçek streak hesabı onaylanmadı. Basit kişisel ilerleme kartı; utandırıcı mesaj/seri kaybı baskısı yok. |
| Arkadaşların | Daire profil görselleri, isim, Çalışıyor/Molada, süre, Tümünü Gör | Küçük sosyal özet; kişilerin varlığı ana sayfada görünür. Sahte mesaj gönderme veya gerçek çevrimiçi iddiası yok. |

Önceki ince ikon menüsü beğenilmiş bir referanstı; son onaylı görsel etiketli menü kullanıyor. Bu nedenle ilk masaüstü uygulamasında etiketli menü önerilir; yalnız ikonlu dar menü kesin şart değildir. Sağ/orta kolon oranları, sticky davranış ve mobil düzen tasarım kararları değil, responsive uygulama ayrıntılarıdır. Öneri: geniş ekranda referans benzeri üç bölge, dar ekranda kartları iki/single kolon akışına al, menüyü erişilebilir açılır veya kompakt menüye dönüştür. Çalışma ve hedef aksiyonları ilk erişilen işlevler olmalı. Yatay taşma olmamalı.

## 7. Çalışma odaları ve dinamik katılım

**ONAYLANDI — yön:** Orman Kütüphanesi atmosferi beğenildi; çalışma kısmı fazla oyun gibi ve görsel olarak dinamik katılımı zorlaştıracak kadar karmaşık olmamalı. Ana sayfa ile aynı marka dilini taşımalı, birlikte çalışma hissini vermeli, yaş kapsayıcı olmalı. Kamera açma zorunluluğu olmayan bir sosyal çalışma deneyimi öngörüldü. Oda içi nihai görsel ve katılımcı yerleşimi onaylanmadı.

**ÖNERİ — ilk frontend oda prototipi:**
- Üst başlık: geri/odadan ayrıl, oda adı, demo katılımcı sayısı; varsa ses ayarı. Ana sayfaya geri dönme açık olmalı.
- Sabit bir orman kütüphanesi/lo-fi illüstrasyonu veya sakin yerel arka plan; ayrı odak paneli. Görseldeki insan sayısı oda katılımını temsil etmek zorunda değil; her yeni kullanıcı için resim yeniden üretilmez.
- Belirgin kişisel odak sayacı (25:00 konuşmadaki örnek süre), başlat/duraklat/sürdür/sıfırla; kişisel hedef alanı. Mola süreleri, Pomodoro zorunluluğu, ortak veya bağımsız zamanlayıcı nihai olarak seçilmedi. İlk demoda kişisel sayaç önerilir.
- Katılımcılar: responsive grid veya sade bağımsız profil kartları; dairesel profil fotoğrafı/özgün yer tutucu, isim, Çalışıyor/Molada/uygun demo durumu. Gerekirse küçük kimlik/gelişim işareti sonradan eklenebilir. WhatsApp gibi salt uzun kişi listesi oda deneyiminin temeli olmasın. Kullanıcının kartı ayırt edilebilir; isim/durum okunur. Büyük karakter çizimleri veya rank zorunlu değil.
- Katılımcı modeli bir veri dizisinden render edilir. Stable id ile React key, dizi uzunluğundan sayı, boş/dolu durumlar, farklı katılımcı sayısı, ekran boyutu ve uzun adlar desteklenir. Oda kapasitesi onaylanmadı; 12 gibi örnekleri ürün limiti yapma. Yerel demo katılım/ayrılma simülasyonu (isteğe bağlı, demo etiketiyle) gösterilebilir. Yeni katılımcı CSS Grid içinde yer alır, ayrılan kaldırılır; illüstrasyon değişmez.
- Oda seçimi: ilk demoda bir Orman Kütüphanesi yeterli olabilir; Sessiz Kütüphane, Matematik Odası, sınıf grubu, sınav grubu, konu odası, farklı oda temaları önerildi fakat nihai liste değil. Oda oluşturma, davet, kapasite ve erişim kuralları belirlenmedi. Yerel oda listesi geliştirilebilir; gerçek lobi kuruldu izlenimi verme.
- Kişisel oturum hedefi yazılabilir, değiştirilebilir ve tamamlanabilir; odak süresi demo veya gerçek yerel süre olarak açıkça ayrılır. Bir oturumdan çıkarken sayacın davranışı belirlenmedi; ilk demoda durdurma/temizleme önerilir, bu seçimi kaydet.
- Ortam sesi, müzik, ses düzeyi ve tam ekran fikirleri tartışıldı; varlıklar, lisans ve nihai davranış onaylı değil. Bu aşamada zorunlu değil; çalışmayan ses kontrolü veya otomatik ses başlatma yok.

### 7.1 Kesinleşmiş lobi kararları (kullanıcı kararı, 2026-11-28)

Aşağıdakiler **ONAYLANDI** ve yukarıdaki ilgili öneri/açık maddelerin yerine geçer:

- Herkese açık ve davetli (özel) lobiler oluşturulabilir.
- Lobi kapasitesini kurucu belirler: en az 2, en fazla 20 kişi.
- Her kullanıcının kendi çalışma sayacı vardır (ortak sayaç yok).
- Kullanıcı istediği zaman çalışmaya başlayabilir ve molaya geçebilir (zorunlu Pomodoro yok).
- Aynı anda yalnızca bir aktif lobide bulunulabilir.
- Kullanıcıların çalışma durumları gerçek zamanlı gösterilir.
- Çalışma ve mola geçmişi kalıcı olarak saklanır.
- Kullanıcı durumları: **Hazırlanıyor**, **Çalışıyor**, **Molada**. Mola süresi çalışma süresine eklenmez.

Hâlâ **AÇIK**: nihai 2D oda tasarımı, avatar animasyonları, dekoratif görseller, ses/müzik, oda temaları.

Oda ekranında tekil bir arka plan + veri odaklı katılımcı bileşenleri teknik olarak düşük maliyetli yaklaşımdır. Masalara fiziksel oturma, harita üzerinde dolaşma, perspektif/animasyon, gerçek zamanlı oyun motoru, dinamik sahne kompozisyonu bu aşamada yapılmaz. Nihai oda tasarımı kullanıcının görsel onayına sunulacak; frontend uygulaması geçici tasarım olarak işaretlenir.

## 8. Diğer ekranlar ve kullanıcı akışları

Aşağıdaki sayfaların menüdeki adları ve ürün fikirleri konuşmada yer aldı. Ana sayfa dışındaki ekranların nihai görsel düzeni onaylanmadı. **İlk uygulama önerisi:** ana sayfa ve oda deneyimi esas; diğer ekranlar mevcut zaman ve mimariye göre küçük, tutarlı demo görünümleri/section'ları olabilir. Çok sayıda sahte tam özellik üretme.

| Ekran/özellik | İçerik ve önerilen demo etkileşimi | Açık kalanlar |
|---|---|---|
| Çalışma Odaları | Mevcut demo odalarını göster, filtre/arama gerekirse yerel, Katıl → oda | Oda oluşturma, kapasite, sınıf/özel oda ve moderasyon kuralları |
| Hedefler | Kişisel hedef ekle, işaretle, düzenle veya sil (basit form) | Hedef çeşitleri, hedef geçmişi, günlük reset, doğrulama |
| Gelişim | Haftalık süre/seri ve kişisel gelişim grafikleri; demo değerleri | Gerçek hesaplama, dönemler, gün sınırı, rank, başarı ölçütleri |
| Takvim / Plan | Referanstaki navigasyon ve Planını Gör; basit yerel plan/önizleme | Takvim veri modeli, etkinlik düzenleme, plan tekrarları |
| Arkadaşlar | **ONAYLANDI (2026-11-28):** kullanıcı adıyla arama, istek gönderme/kabul, arkadaşların çevrim içi durumu, arkadaşın herkese açık lobisine katılma (§9.1, §15.4) | Engelleme, şikâyet, moderasyon (gerçek kullanıcılardan önce); özel mesajlaşma kapsam dışı |
| Profil | **ONAYLANDI (2026-11-28):** görünen ad ve kullanıcı adı düzenleme, hazır avatarlar, profil fotoğrafı, isteğe bağlı ülke ve bayrak, kısa biyografi (§9.1, §15.4) | Yaş bilgisi, rank görünürlüğü, profil istatistikleri |
| Karşılama / giriş | Mevcut geçici karşılama ekranı ana uygulamayla değiştirilebilir | Kayıt/giriş ekranı, onboarding, Supabase Auth, doğrulamalar |
| Sohbet / soru sorma | Ana fikirde akran ve öğretmen desteği | UI tasarımı, gerçek sohbet, moderasyon, öğretmen rolü ve güvenlik; bu aşamada entegrasyon yok |
| Küresel orman | **İPTAL EDİLDİ (kullanıcı kararı, 2026-11-28):** Türkiye Çalışma Ormanı haritası geliştirilmeyecek. | — |

Önerilen demo akışı: Ana Sayfa → Katıl / Çalışma Odaları → Orman Kütüphanesi → kişisel hedef → sayacı başlat/duraklat → tamamla veya ayrıl → ana sayfaya dön. Alternatif: Ana Sayfa → Hedef Belirle → hedefi ekle/işaretle → aynı veriyi ana sayfada gör. Arkadaş varlığını görmek motivasyon kaynağıdır; çalışmayan öğrenciye suçluluk veya baskı mesajı gösterme. Arama/filtre yalnızca mevcut yerel veriye uygulanır. Her gösterilen birincil CTA çalışmalı; kapsam dışı aksiyonlar açıkça devre dışı veya önizleme olarak belirtilmeli.

## 9. Profil, oyunlaştırma, rank ve karakterler

**ONAYLANDI:** Oyunlaştırma ikincil ve abartısız; kullanıcı kendi ilerlemesini görür. Profil ve çalışma serileri ana fikirde de var, son ana sayfa referansında seri kartı mevcut. Orman metaforu ilham kaynağıdır, oyun sistemi zorunlu değildir.

**AÇIK / ERTELENDİ:**
- İnsan benzeri çizgi karakter, anime/pixel art, hayvan karakter, kıyafet ve aksesuar kişiselleştirme tartışıldı; kullanıcı çok oyun gibi görünmesini istemedi. Karakter sistemi kesinleşmedi. İlk frontend için fotoğraf/baş harfi/doğa illüstrasyonlu dairesel profil yer tutucusu yeterlidir; karakter editörü, giydirme ve animasyon yok.
- Rank gündeme geldi; Tohum/Filiz/Fidan/Kök/Çınar gibi isimler ve profil yanında rank amblemi önerildi. Kullanıcı oyun referansını bırakmak istedi. Rank tasarımı, adları, puanları, seviyeleri, kazanma koşulları ve görünürlüğü belirlenmedi. Rank sistemi veya otomatik seviye hesaplaması kodlama. Gerekirse ileride bağımsız bir tasarım kararıyla eklenebilir.
- Başarı rozetleri, büyüyen bitki, profil çerçeveleri, hedef ödülleri tartışıldı; ilk sürüm için işlevsel zorunluluk değildir. Referanstaki filiz statik illüstrasyon olabilir.
- Streak için hangi günün sayılacağı, minimum süre, kaçırılan gün, tatil, yerel saat, geriye dönük hesaplama belirlenmedi. Örnek seri gerçekmiş gibi hesaplanmamalı; gerçek metrik ileride tasarlanmalı.
- Rekabetçi liderlik tablosu, rank düşürme, oyun içi para, alışveriş ve cezalandırıcı motivasyon önerilmiyor; bu fazda yok. Öğrencileri çalışma süresine veya başarıya göre birbirine üstün gösterme. Öz motivasyonu doğrudan ölçtüğümüzü iddia etme.

### 9.1 Kesinleşmiş arkadaşlık ve profil kararları (kullanıcı kararı, 2026-11-28)

Aşağıdakiler **ONAYLANDI** ve §8, §9 ve §10'daki ilgili açık maddelerin yerine geçer:

- Kullanıcı adı ve görünen adı düzenleme.
- Hazır avatarlar (doğa temalı, Sage & Wood) ve kendi profil fotoğrafını yükleme.
- İsteğe bağlı ülke seçimi ve bayrak; ülke gizlenebilir, konum tespiti yapılmaz.
- Kısa biyografi (en fazla 150 karakter).
- Kullanıcı adıyla arkadaş arama; arkadaşlık isteği gönderme ve kabul etme.
- Lobiden ve sohbetten kullanıcı profiline erişme.
- Arkadaşların çevrim içi durumunu görme (yaklaşık; Çalışıyor / Molada / Çevrim içi / Çevrim dışı).
- Arkadaşın bulunduğu herkese açık lobiye katılma.
- **İptal:** Türkiye Çalışma Ormanı haritası.

Hâlâ **AÇIK**: profil istatistikleri (toplam süre, seri, ustalık), engelleme/şikâyet/moderasyon, yaş bilgisi. (2026-11-29: gelişmiş profil ve global lobi kararları için §16.)

## 10. Erişilebilirlik, responsive ve güvenlik

- Türkçe arayüz ve Türkçe karakter desteği; şimdilik nihai çoklu dil seçimi yapılmadı. Metinleri bileşenlere anlamlı şekilde yerleştir; ileride i18n eklenebilmesine engel olma.
- Klavye ile kullanım, görünür odak, semantic HTML, etiketli form alanları, ikon butonlarının erişilebilir adı, anlamlı görseller için alt metin, dekoratif görseller için boş alt metin. Durumlarda hem metin hem renk kullan; grafik için metinsel özet bulunmalı.
- Masaüstü referans korunurken tablet ve mobilde işlevler kaybolmamalı. Önerilen kontrol ekranları 1440/1280, 768 ve 390/360 px; kesin breakpoint seçilmedi. Uzun Türkçe adlar, hedef metinleri ve katılımcı listeleri taşmamalı. Dokunmatik hedefleri rahat boyutta tut.
- Küçük yaştaki kullanıcılar da hedef kitlede olduğundan gerçek ad, okul, yaş, konum, özel fotoğraf veya iletişim bilgisi toplama. Demo kullanıcılar kurgu olmalı. Bu fazda hesap, mesaj, takip, gerçek bildirim veya konum izni yok. Gelecekte gizlilik, yaşa uygun izinler, arkadaşlık, raporlama/engelleme, moderasyon ve güvenli varsayılanlar tasarlanmalı. Ülke/şehir toplu sayıları için kesin konum zorunlu olmamalı.

## 11. Frontend sınırı ve gelecekte Supabase (uygulama önerileri)

Mevcut bilinen altyapı: Windows, VS Code, React + JavaScript + Vite, npm, Git, ESLint. Yerel proje `D:\Hackathon\studycircle`. GitHub: `https://github.com/patatesyermisin/studycircle`. Kullanıcıya göre temel klasör yapısı ve kalıcı proje hafıza dosyaları mevcut, yalnız geçici karşılama ekranı var. Bu doküman hazırlanırken repository, `package.json` ve mevcut dosyalar incelenmedi; gerçek yapıyı Claude Code yerelde okumalı.

- Mevcut klasör/entry point, package manager, JavaScript ve CSS yaklaşımını koru. TypeScript, Next.js, Tailwind, oyun motoru veya yeni UI framework'üne geçiş yapma. Mevcut bağımlılıklar uygunsa kullan; yeni paket gereksinimini önceden gerekçelendir. Yönlendirme mevcut mekanizma varsa onunla yapılır; yoksa basit React state ile demo görünüm geçişi mümkün, gerçek URL yönlendirme kesin şart değil.
- Bileşenler örneğin AppShell, Sidebar, Header, Dashboard, HeroCard, FeaturedRoomCard, GoalCard, WeeklyProgress, StreakCard, FriendsSummary, RoomList, StudyRoom, ParticipantCard/Grid, FocusTimer olarak ayrılabilir. Bunlar yeni dosya yapısı emri değil, mevcut yapıya uyarlanacak sorumluluklardır.
- Mock veriyi JSX içinde tekrarlama. Mevcut yapıya uygun bir mock data / servis sınırı oluştur; UI'nın demo mu gerçek mi olduğunu ayıran yerel adaptör. İleride Supabase Auth, lobi/katılımcı presence ve arkadaşlık veri kaynakları değiştirilebilir olmalı. Şu an Supabase istemcisi, env anahtarı, migration/SQL, tablo şeması, RLS veya Realtime bağlantısı oluşturma. Vercel dağıtımı yapma.
- Örnek veri şekilleri (nihai DB modeli değildir): `User { id, displayName, avatarUrl? }`; `Room { id, name, description, themeKey }`; `Participant { userId, roomId, status }`; `Goal { id, title, completed }`; `StudySession { id, userId, roomId?, startedAt, endedAt?, focusedSeconds }`; `Friend { userId, status, roomId? }`. Katılımcı listesinde kullanıcı/oda ilişkisinden, grafikte verinin kaynağından türet; ID'ler kararlı olsun. Durum değerleri örneğin `focusing`, `break`, `idle` (UI Türkçe). Gelecekteki veri modeli kullanıcı onayına bağlı.
- React state ile yerel işlevler. İsteğe bağlı küçük localStorage (yalnız demo hedefler/tercihler, anahtar adı proje kapsamlı; kişisel hassas veri yok) ancak mevcut yapıya uygunsa; gerçek hesap kalıcılığı değildir. Sayaç için `setInterval` temizliği, tekrar başlatmada çift interval önleme, gerçek geçen zaman hesabı ve kalan süre alt sınırı; mümkünse süreyi timestamp'ten türet. Duraklatmada süre korunmalı. Ortak sunucu sayacı veya presence taklidi gerçekmiş gibi yapılmaz.
- Oda katılımı yalnızca yerel demo state değişikliği. Katılımcı ve arkadaş durumları sahte canlı sinyaller değil. Başlık/etiket ile bu fazın demo olduğu anlaşılmalı. Gelecek servislerde yükleniyor/boş/hata durumları desteklenebilecek bileşen sınırı bırak, bugün ağ çağrısı uydurma.

## 12. İlk faz kabul ölçütleri

Bu ölçütler, kullanıcıya teslim edilecek Claude görevi için önerilen minimum uygulama kapsamıdır. Ana sayfa dışında nihai görsel onay verilmiş sayılmaz.

- Ana sayfa son referansa benzer hiyerarşide; A paleti, koyu yeşil menü, kontrollü orman manzarası, hedefler, oda CTA, gelişim, seri, arkadaş özeti. Yeşil yalnız küçük butonlarda kalmıyor; çocuksu, aşırı beyaz veya fotogerçekçi AI yoğunluğu yok.
- Oda seçme/katılma, geri dönme, hedef ekleme/tamamlama, kişisel sayaç başlatma/duraklatma/sürdürme/sıfırlama gibi demo etkileşimleri çalışıyor. Oda katılımcıları bağımsız ve dinamik; ekle/çıkar simülasyonu varsa sayı doğru ve UI taşmıyor. Gerçek ağ bağlantısı iddia edilmiyor.
- Mobilde okunabilir ve erişilebilir; klavye odakları, kontrast, boş durumlar, uzun adlar, farklı katılımcı sayıları kontrol edilmiş. Var olmayan servis/özellikler açıkça işaretli. Temsili istatistikler demo olarak belirtilmiş.
- `npm run lint` ve `npm run build` (gerçek package script adlarına göre) çalıştırılmış; sonuçları dürüstçe kaydedilmiş. Mevcut test altyapısı varsa relevant testler yürütülmüş; yoksa manuel senaryolar listelenmiş. Test edilmemiş olana geçti denmez.
- Backend, Supabase, deployment, hesap, chat, rank, karakter editörü, çok oyunculu oyun dünyası kurulmadı. Yeni bağımlılıklar ve mimari değişiklikler kullanıcı onayı olmadan yok.
- `PROGRESS.md` yalnız gerçekleştirilen işler/test sonuçları ve kalan kararlarla güncellenmiş; diğer hafıza dosyalarının anlamı korunmuş. Tasarım kararı kullanıcıya sorulmadan onaylı hale getirilmemiş.

## 13. Karar bekleyen konular (kontrol listesi)

1. Çalışma odasının nihai görsel düzeni; profil kartı biçimi ve tema seçenekleri.
2. Oyunlaştırmanın kapsamı: rank olacak mı; seri/rozet/bitki hesaplama ve görünürlük kuralları; karakterler kullanılacak mı.
3. Font, logo, özgün illüstrasyonlar, ikon seti, kesin ölçüler, mobil navigasyon davranışı.
4. Oda türleri, erişim/kapasite, ortak veya kişisel süre, mola ve oturum tamamlanma kuralları.
5. Arkadaşlık, sohbet, öğretmen grupları, hesap, yaşa uygunluk, gizlilik ve moderasyon.
6. İstatistikler/seri tanımları, gün ve saat dilimi, verinin kalıcılığı; gerçek topluluk coğrafyası gösterilecek mi.
7. Kayıt/giriş/onboarding, takvim detayları, profil ayarları ve i18n.

Bunlar hakkında yeni gereksinim uydurma. İlk frontend için geri alınabilir prototip kararları belgele; kapsamı büyüten veya marka kimliğini değiştiren seçimlerde kullanıcı onayı al.

## 14. Kaynaklar ve karar geçmişi

- Proje ana fikir belgesi: `Ana fikir.docx` (motivasyon eksikliği, yaşlar boyunca süreklilik, sınıf ve konu grupları, arkadaşlar, seriler, sohbet, öğretmen desteği, web uygulaması).
- `Jurinin-dedikleri.txt`: öz motivasyon, öz düzenleme, iç motivasyon, öğrenme motivasyonu, süsleyici öğelerin ikincil olması, önemli bir sorunu basit çözmek.
- `genel-olarak-kurallar-ve-temalar.txt`: Öğrenmeyi Yeniden Tasarla, Öğretimi Zenginleştir, Okulda Etkileşimi Güçlendir. Hangi temaya resmen başvurulacağı bu konuşmada kesinleşmedi.
- Bu tasarım sohbetindeki kullanıcı tercihleri ve son onaylı dashboard konsepti; önceki taslaklar nihai referans değildir.
- Bu belgede uygulama kapsamı/teknik öneriler açıkça ayrılmıştır. Gerçek kod, çalışma ortamı, Git durumu ve mevcut hafıza dosyaları doğrulanmadı; Claude Code yerelde inceleyecektir.

## 15. Uygulama sırasında alınan tasarım düzeltmeleri

### 15.1 Bugünkü Odak kartı — sabit yükseklik ve kaydırılabilir liste (2026-11-28)

**Sorun (kullanıcının manuel testi):** Çok sayıda hedef eklendiğinde Bugünkü Odak kartı uzuyor, aynı grid satırındaki kartların (manzara kartı, Orman Kütüphanesi) boyutunu ve yerleşimini bozuyordu.

**Kullanıcının istediği düzeltme ve uygulanışı:**

- Masaüstünde kartın boyutu sabit kalır. Hedef listesi alanına sabit yükseklik verildi (216px, yaklaşık üç hedef). Hedef sayısı grid satırının yüksekliğini etkilemez.
- Hedef sayısı arttığında yalnızca hedef listesi dikey kayar (`overflow-y: auto`). Başlık, ilerleme çubuğu ve hedef ekleme alanı sabit kalır.
- Kaydırma çubuğu Sage & Wood paletiyle uyumlu: ince, başparmak `--color-primary`, iz `--color-surface`.
- Uzun hedef metinleri satır içinde kırılır (`overflow-wrap: anywhere`); kartın dışına taşmaz.
- Hedef sayısı sınırlandırılmadı.
- Mobilde (≤640px) kart içerik kadar büyür; liste en fazla 320px olur, sonrasında kayar.

**Aynı değişiklikle eklenen küçük öğeler (geri alınabilir prototip kararı):**

- Başlığın altında ince ilerleme çubuğu (tamamlanan / toplam hedef; `--color-primary`). Sayısal bilgi "x/y tamamlandı" metniyle de verilir; çubuk dekoratiftir.
- Her hedefte silme butonu (çöp kutusu ikonu, erişilebilir ad: "… hedefini sil").
- Tamamlanan hedefin metni soluk ve üstü çizili gösterilir; durum yalnızca renkle değil, onay kutusu ve çizgiyle de belirtilir.
- Yükleme, boş liste ve bağlantı hatası durumları aynı sabit liste alanında gösterilir; hata durumunda "Tekrar dene" butonu bulunur.

### 15.2 Çalışma lobileri — işlevsel arayüz prototipi (2026-11-28)

**Durum: ÖNERİ / PROTOTİP.** Nihai 2D oda tasarımı onaylanmadı; bu ekran işlevsel ve geçicidir. Sage & Wood paleti ve mevcut kart dili kullanıldı; illüstrasyon, animasyon ve oyun öğesi eklenmedi.

**Çalışma Odaları sayfası (lobide değilken):**

- Sol: "Açık lobiler" listesi; ad/konu araması, kişi sayısı/kapasite, kurucu adı, "Katıl" butonu. Dolu lobide buton "Dolu" ve devre dışı.
- Sağ: "Lobi oluştur" formu (ad, konu, isteğe bağlı açıklama, kapasite 2–20, Herkese açık / Davetli) ve "Davet koduyla katıl" kartı.
- 1000px altında tek sütun.

**Lobi ekranı (lobideyken):**

- Üstte başlık kartı: lobi türü ve konu, lobi adı, açıklama, kişi/kapasite, kurucu (ad ve @kullanıcıadı), canlı bağlantı durumu, "Lobiden ayrıl".
- Solda "Senin oturumun": durum etiketi, büyük sayaç (mevcut çalışma veya mola süresi), tek ana eylem butonu (Çalışmaya başla / Molaya geç / Çalışmaya dön) ve "Oturumu bitir", bugünkü toplam çalışma. Davetli lobide altında davet kodu ve "Kopyala".
- Sağda katılımcı kartları (CSS Grid): baş harfli avatar, görünen ad, @kullanıcıadı, "Sen" ve "Kurucu" etiketleri, durum etiketi ve süre, bugünkü toplam. Kendi kartın koyu yeşil çerçeveli.
- Durum etiketleri renk + metin birlikte: Hazırlanıyor (krem), Çalışıyor (koyu yeşil), Molada (koyu ahşap), Bağlantı yok (kesikli çerçeve).
- 900px altında tek sütun; 480px altında katılımcı kartları tek sütun.

**Ana sayfa lobi kartı:** Demo "Orman Kütüphanesi" verisi kaldırıldı. Kart artık gerçek veri gösteriyor: kullanıcının lobisi ("Lobiye dön"), yoksa en kalabalık açık lobi ("Katıl"), hiç lobi yoksa "Lobi oluştur". Kütüphane illüstrasyonu dekor olarak korundu.

### 15.3 Lobi sohbeti — işlevsel arayüz prototipi (2026-11-28)

**Durum: ÖNERİ / PROTOTİP.** Lobi ekranının (§15.2) mevcut düzeni ve sayaçları korunarak eklendi; Sage & Wood paleti ve kart dili kullanıldı.

- Başlık kartında "Sohbeti gizle / Sohbeti aç" butonu (`aria-expanded`); panel varsayılan olarak açık. Panel içinde de "Sohbeti gizle" bağlantısı var.
- Yerleşim: ≥1280px'te üçüncü sütun (sayaç | katılımcılar | sohbet); 900–1279px'te katılımcıların altında tam genişlik; 900px altında tek sütun, en altta.
- Mesaj listesi sabit yükseklikte kendi içinde kayar (360px; ≥1280px 440px; ≤640px en fazla 55vh). Kaydırma çubuğu §15.1 ile aynı. Kullanıcı alttaysa yeni mesajda en alta inilir; yukarıda okuyorsa konum korunur.
- Başkalarının mesajı: solda 32px baş harfli avatar, pastel yeşil balon, ad ve saat. Kendi mesajın: sağa yaslı, koyu yeşil balon, krem yazı, ad yerine "Sen", avatarsız.
- Saat: bugünse "14:05", önceki günse "27 Kas 14:05".
- Yazma alanı: 2 satırlık metin kutusu; Enter gönderir, Shift+Enter yeni satır; "x karakter kaldı" sayacı (son 50 karakterde kalın); 500 karakter sınırı. Hata mesajları formun altında (koyu ahşap kenarlı krem kutu).
- Durumlar: "Mesajlar yükleniyor…", boş sohbet ("Henüz mesaj yok…"), yükleme hatası + "Tekrar dene".
- Erişilebilirlik: liste `role="log"` ve `aria-live="polite"`; görünmez etiketli metin kutusu; durumlar yalnızca renkle verilmez.
- Yok (kullanıcı kararı): okunmamış sayacı, yazıyor göstergesi, okundu bilgisi, düzenleme, özel mesaj, ses, dosya.


### 15.4 Arkadaşlık ve profil — işlevsel arayüz prototipi (2026-11-28)

**Durum: ÖNERİ / PROTOTİP.** Mevcut kart dili ve Sage & Wood paleti kullanıldı; çalışan ekranlar yeniden tasarlanmadı.

- **Hazır avatarlar (10):** Tilki, Baykuş, Ayı, Geyik, Tavşan, Sincap, Panda, Kedi, Kirpi, Kurbağa. Daire içinde, düz geometrik şekillerle çizilmiş özgün SVG'ler; renkler yalnızca palet token'larından. Avatar seçilmezse mevcut baş harfli daire.
- **Profilim sayfası** (profil menüsü → "Profilimi düzenle"): solda "Profil bilgileri" formu (görünen ad, `@` önekli kullanıcı adı, biyografi + kalan karakter, ülke açılır listesi; ilk seçenek "Gösterme"), sağda "Profil fotoğrafı ve avatar" (96px önizleme, "Fotoğraf yükle/değiştir", "Fotoğrafı kaldır", "Baş harfler" + 10 hazır avatar ızgarası; seçili olan koyu yeşil çerçeveli). "Profilimi önizle" butonu kendi profil pencereni açar. 1000px altında tek sütun.
- **Profil penceresi** (modal, en fazla 480px): 96px avatar, görünen ad, @kullanıcıadı, ülke adı ve bayrağı, arkadaşsa durum etiketi, biyografi kutusu (yoksa "Henüz biyografi eklenmemiş."), arkadaş herkese açık bir lobideyse lobi kutusu ve "Katıl", "İstatistikler" bölümünde yalnızca "ileride burada gösterilecek" açıklaması (sahte sayı yok), duruma uygun arkadaşlık butonu. E-posta gösterilmez.
- **Arkadaşlar sayfası:** solda "Arkadaşların (n)" listesi (çalışanlar → moladakiler → çevrim içi → çevrim dışı; her satırda avatar, ad, @kullanıcıadı, bayrak, durum etiketi, varsa açık lobi kutusu); sağda "Kullanıcı ara" ve "Arkadaşlık istekleri" (gelen: Kabul et / Reddet, giden: İsteği iptal et). "Arkadaşlıktan çıkar" yalnızca profil penceresinde (onaylı).
- **Durum etiketleri:** Çalışıyor (koyu yeşil), Molada (koyu ahşap), Çevrim içi (yeşil çerçeveli açık zemin), Çevrim dışı (kesikli çerçeve). Renk + metin birlikte.
- **Ana sayfa arkadaş kartı:** demo verisi ve "Demo" etiketi kaldırıldı; en fazla 4 arkadaş, durum etiketi ve varsa lobi adı; gelen istek varsa "n yeni arkadaşlık isteğin var" bağlantısı.
- **Lobi ve sohbet:** katılımcı kartlarında ve sohbet mesajlarında gerçek avatar/fotoğraf; ada tıklayınca profil penceresi açılır.
- **Bayrak:** bayrak emojisi desteklenmeyen sistemlerde (Windows) iki harfli ülke kodu rozeti.

### 15.5 Özel mesajlar (DM) — işlevsel arayüz prototipi (2026-11-29)

**Durum: ÖNERİ / PROTOTİP.** Lobi sohbetinin (§15.3) balon dili ve Sage & Wood paleti kullanıldı; mevcut ekranlar yeniden tasarlanmadı.

- **Menü:** sol menüde "Mesajlar" (konuşma balonu ikonu). Okunmamış mesaj varsa öğenin sağında krem zeminli küçük sayı rozeti ("99+" üst sınır); ekran okuyucu için "okunmamış" metni.
- **Mesajlar sayfası:** masaüstünde solda "Konuşmalar" kartı (avatar, ad, son mesaj özeti — kendi mesajında "Sen:" öneki, lobi davetinde "Lobi daveti" —, saat/tarih, koyu yeşil okunmamış sayısı), sağda konuşma. 800px altında liste ve konuşma arasında geçiş; konuşmada "← Konuşmalar" butonu.
- **Konuşma:** başlıkta avatar, ad (tıklayınca profil penceresi), @kullanıcıadı, "Şikâyet et" ve "Engelle / Engeli kaldır". Mesaj alanı krem zemin, kendi içinde kayar. Kendi mesajın sağda koyu yeşil balon, karşı tarafınki solda pastel yeşil. Her mesajda saat; gün değişiminde "Bugün" / "Dün" / tarih ayırıcısı. Gelen mesajlarda küçük "Şikâyet et" bağlantısı. Üstte "Daha eski mesajları yükle".
- **Düzen (WhatsApp tarzı, 2026-11-29 düzeltmesi):** Mesajlar düzeni kullanılabilir ekran yüksekliğine sabittir; mesaj sayısı arttıkça sayfa uzamaz. Yalnızca mesaj listesi ve sol konuşma listesi kendi içinde kayar (ince, `--color-primary` başparmaklı kaydırma çubuğu); konuşma başlığı üstte, yazma alanı altta sabittir. Mobilde konuşma açıkken sayfa alt başlığı gizlenir.
- **Yazma alanı:** 2 satırlık metin kutusu (Enter gönder, Shift+Enter yeni satır), kalan karakter sayacı, herkese açık lobideysen "Lobime davet et". Mesajlaşılamıyorsa yazma alanı yerine koyu ahşap kenarlı bilgi kutusu ("salt okunur").
- **Lobi davet kartı:** kesikli çerçeveli krem kart; "Seni çalışma lobisine davet ediyor", lobi adı, konu ve doluluk, "Katıl" (dolu: "Dolu", kapanmış: "Bu lobi kapanmış", başka lobideysen açıklama).
- **Şikâyet penceresi:** neden seçenekleri (Spam, Taciz veya zorbalık, Uygunsuz içerik, Başkasının kimliğine bürünme, Diğer), isteğe bağlı 300 karakter açıklama, gizlilik notu.
- **Profil penceresi:** "Mesaj gönder" (yalnızca arkadaşsanız), alt kısımda "Engelle / Engeli kaldır" ve "Şikâyet et". **Arkadaşlar sayfası:** her arkadaş satırında "Mesaj gönder". **Profilim:** "Engellediğin kişiler" kartı.

### 15.6 Sohbet fotoğrafları — işlevsel arayüz prototipi (2026-11-29)

**Durum: ÖNERİ / PROTOTİP.** Lobi sohbeti (§15.3) ve DM (§15.5) yazma alanlarına eklendi; ortak bileşenler kullanılır, mevcut düzen değişmedi.

- **Ekleme:** yazma alanının altındaki eylem satırında "Fotoğraf ekle" (seçiliyken "Fotoğrafı değiştir") butonu; Gönder'in solunda. Dosya seçici yalnızca JPG, PNG, WebP gösterir.
- **Gönderim öncesi önizleme:** metin kutusunun üstünde kesikli çerçeveli krem kutu: 72px kare küçük resim, durum metni ("Fotoğraf hazırlanıyor…", "gönderime hazır", "Fotoğraf yükleniyor…"), hata metni ve "Fotoğrafı kaldır". Fotoğraf seçiliyken metin kutusu "Fotoğraf için açıklama yaz (isteğe bağlı)…" der; Gönder metin olmadan da etkindir; yükleme sırasında "Yükleniyor…".
- **Balondaki fotoğraf:** en fazla 260px genişlik ve 320px yükseklik, ince çerçeve, küçük köşe; oran önceden ayrılır (görsel yüklenirken mesaj alanı zıplamaz). Yüklenene kadar "Fotoğraf yükleniyor…", erişilemezse "Fotoğraf yüklenemedi.", kaldırılmışsa "Fotoğraf artık kullanılamıyor." Açıklama varsa fotoğrafın altında.
- **Büyük önizleme:** fotoğrafa tıklayınca koyu yeşil zeminli pencere; ekrana sığacak kadar büyük, sağ üstte krem "×"; Escape ve arka plana tıklama kapatır. Mobilde ekranın %96'sına kadar.
- **DM konuşma listesi:** son mesaj fotoğrafsa "Fotoğraf" (açıklama varsa "Fotoğraf · açıklama").

## 16. Kesinleşmiş ürün planı: gelişmiş profil ve global lobi (kullanıcı kararı, 2026-11-29)

**Durum: ONAYLANDI (ürün kararı) — İŞLEVSEL PROTOTİP KODLANDI (2026-11-30, §16.4).** Nihai görsel ayrıntılar ayrı arayüz aşamasında (geliştirme sırasında 6. görev) onaylanacak. Ayrıntılı kurallar: PROJECT_CONTEXT.md → "Kesinleşmiş Ürün Planı". Gelişmiş profil (sıra 4) global lobi filtrelemeden (sıra 5) önce yapılır.

### 16.1 Gelişmiş profil — tasarım ilkeleri

- Mevcut alanlar korunur: kullanıcı adı, görünen ad, hazır avatarlar, profil fotoğrafı, biyografi, ülke ve bayrak (§15.4).
- Profil düzenleme ve görüntüleme aynı bölüm sırasını kullanır: **Temel profil bilgileri → Akademik ve mesleki roller → Kişisel bilgiler ve diller → Eğitim bilgileri → Mesleki bilgiler → Hakkımda**.
- **Roller** (en fazla 3): Öğrenci, Öğretmen, Akademisyen, Araştırmacı, Girişimci, Çalışan, CEO / Kurucu, Freelancer, Mezun, Diğer. Her rol özgün çizgisel ikon + küçük etiket (pill). Kullanıcı beyanıdır: "doğrulanmış" rozeti, onay işareti veya yetki izlenimi verilmez.
- **Eğitim:** üniversite, bölüm, eğitim seviyesi ve seviyeye bağlı sınıf/dönem seçici (seviye değişince geçersiz sınıf temizlenir; Mezun'da sınıf alanı gösterilmez). **Mesleki:** şirket, uzmanlık alanı. Üniversite ve şirket bağımsız alanlardır. Kurum adları kullanıcı beyanıdır; doğrulanmış gibi gösterilmez.
- **Diller:** birden fazla dil; ülkeden bağımsız; küçük etiketlerle.
- Ortak profil penceresi (arkadaş listesi, lobi katılımcısı, sohbet) yeni alanları tutarlı gösterir; boş veya gizlenmiş alanlar başkalarının görünümünde hiç yer kaplamaz.
- Her yeni alan isteğe bağlıdır; düzenleme ekranında alan başına paylaşım/gizleme kontrolü bulunur. Gizlenen bilgi arayüzde de, API'de de başkalarına gitmez.
- Reşit olmayan kullanıcıların okul, sınıf ve kurum bilgileri kimlik tespitine yol açmayacak şekilde ele alınır (§10); kurallar kesinleşmeden bu bilgiler genel lobi aramasında kullanılmaz.

### 16.2 Global lobi — tasarım ilkeleri

- **Lobi oluşturma formu:** mevcut alanlar (§15.2) + **Çalışma dili** seçimi. Lobiye ülke seçilmez.
- **Arama ve filtreler:** arama kutusu (lobi adı, konu, paylaşılan üniversite ve şirket adları); filtreler: çalışma dili, katılımcı ülkesi, üniversite, şirket, rol, eğitim seviyesi, sınıf/dönem, ders/çalışma konusu, boş kapasite. Birden fazla filtre birlikte; "Filtreleri temizle"; "n lobi bulundu"; anlaşılır boş durum. Uzun listeler (üniversite, şirket) aranabilir seçici. Mobilde filtreler katlanabilir bir panelde.
- **Eşleşme:** varsayılan olarak lobi genelindeki dağılıma göre (farklı filtrelerin aynı kişide eşleşmesi gerekmez); arayüzde bu kural kısa bir açıklamayla belirtilir.
- **Lobi kartı (katılmadan önce):** ad, konu, çalışma dili, "katılımcı / kapasite"; ardından yalnızca bilgisi olan dağılım bölümleri: Ülkeler (bayrak), Üniversiteler (akademik ikon), Şirketler (kurum ikonu), Roller (rol ikonları), Eğitim seviyeleri, Sınıflar (yalnızca paylaşımına izin verilenler). Her bölüm kişi sayısına göre büyükten küçüğe; ilk birkaç satır + "Daha fazlasını göster"; kart gereksiz büyümez; altta "Lobiye Katıl".
- Rol sayılarının toplamı katılımcı sayısını aşabilir (kişi başına birden fazla rol); bu durum kafa karıştırmayacak şekilde etiketlenir.
- Dağılımlar mevcut katılımcıların güncel profillerinden gelir; özel lobiler listelenmez. Örnek kartlar (ör. "Girişimcilik ve Teknoloji Ormanı") yalnızca tasarım örneğidir; arayüzde sahte katılımcı, kurum veya istatistik gösterilmez.

### 16.3 Görsel dil

Sage & Wood korunur: orman teması, koyu yeşil ve krem tonları, sade modern kartlar, anlaşılır özgün ikonlar, küçük profil etiketleri, düzenli bilgi hiyerarşisi, mobil uyumluluk ve kolay kullanılabilir filtreler.

### 16.4 Uygulanan işlevsel prototip (2026-11-30)

**Durum: ÖNERİ / PROTOTİP.** Nihai görsel tasarım ayrı arayüz aşamasında yapılacak; mevcut kart, buton ve form dili (§15.2, §15.4) kullanıldı.

- **Profilim:** "Profil bilgileri" kartı iki bölüme ayrıldı: **Temel profil bilgileri** (görünen ad, kullanıcı adı, ülke) ve **Hakkımda** (biyografi); aynı RPC ile kaydedildikleri için aynı kartta kaldı. Yeni tam genişlikte **"Eğitim, iş ve diller"** kartı: Akademik ve mesleki roller → Eğitim bilgileri → Mesleki bilgiler → Diller; ayrı "Kaydet". (Plandaki "Kişisel bilgiler ve diller" bölümü, görev metnindeki sıraya göre "Diller" olarak sona alındı.)
- **Roller:** yuvarlak seçim etiketleri (özgün çizgisel ikon + ad); seçili olan `--color-primary` zeminli; 3 seçilince diğerleri soluklaşır.
- **Eğitim:** seviye seçici; sınıf/dönem seçici yalnızca seviyenin sınıfları varsa görünür. Ortaokul/lise seçilince "Herkes" seçeneği okul ve sınıf için listeden çıkar ve açıklama kutusu görünür.
- **Paylaşım:** her bölümün altında kilit ikonlu "Kimler görebilir" seçici (Yalnızca ben / Arkadaşlarım / Herkes); varsayılan "Yalnızca ben".
- **Diller:** "Konuştuğun dil ekle" seçici + kaldırılabilir küçük etiketler (×).
- **Profil penceresi:** biyografinin altında rol etiketleri (ikonlu, açık yeşil) ve ikonlu bilgi satırları (Eğitim, Üniversite / okul, Bölüm, Şirket, Uzmanlık, Diller). Yalnızca dolu ve görmene izin verilen alanlar; başkasının profilinde boş biyografi metni gösterilmez. Roller varsa "kullanıcının beyanıdır" notu.
- **Lobi oluşturma:** "Çalışma dili (isteğe bağlı)" seçici (varsayılan "Belirtme").
- **Açık lobiler:** arama kutusu (ad, konu, üniversite, şirket) altında "Filtreler (n)" butonu ve "Filtreleri temizle"; açılan krem panelde uyumlu ızgara (mobilde tek sütun) ve gizlilik notu. Üniversite, şirket ve konu aranabilir metin alanı (tarayıcı önerileri); dil, ülke ve sınıf seçicileri yalnızca açık lobilerde bulunan değerleri sayılarıyla gösterir. Sonuç satırı "n lobi bulundu"; boş durumda arama ikonu, açıklama ve "Filtreleri temizle".
- **Seçim listeleri (2026-12-01):** ortak `SearchableSelect` — krem zeminli tetikleyici (yuvarlatılmış, aşağı ok), açılan krem panel en fazla ~280px ve kendi içinde ince yeşil kaydırma çubuğuyla kayar; uzun listelerde üstte arama kutusu; seçili satırda ✓ ve kalın yazı; etkin satır yeşil çerçeveli; grup başlıkları (ör. "Türkiye / Diğer ülkeler", konu kategorileri) küçük büyük harf; filtrelerde sağda lobi sayısı. Çoklu seçimde seçilenler tetikleyicinin altında açık yeşil, × ile kaldırılabilir etiketler; "n/3 seçildi". Katalog alanlarında "Listede yok: “…” olarak ekle" satırı.
- **Konu etiketleri:** lobi kartında ve lobi ekranında açık yeşil küçük etiketler; özel konu açıklaması varsa altında.
- **Lobi kartı:** meta satırına "Dil: …" (eski lobilerde "Belirtilmemiş"); altında yalnızca bilgisi olan dağılım bölümleri: Ülkeler (bayrak), Roller, Eğitim seviyesi, Sınıf / dönem, Üniversiteler, Şirketler. Her değer küçük krem etiket + yeşil sayı rozeti; ilk 3 değer + "Daha fazlasını göster (+n)". Lobi ekranının üst bilgisinde de "Dil: …" görünür.
- **Kurucu (2026-12-01):** lobi kartı meta satırında ve lobi ekranı üst bilgisinde "Kurucu:" + küçük avatar + ad; tıklanabilir yuvarlak buton (hover'da krem zemin, ad altı çizili) → ortak profil penceresi.

## 17. Final arayüz toparlaması ve yeni sayfalar (2026-12-02)

**Durum: ÖNERİ / PROTOTİP (final geliştirme).** Sage & Wood paleti, kart dili, ikon seti ve mevcut düzenler korundu; yeni renk kodu eklenmedi (yarı saydam tonlar `color-mix` ile token'lardan).

- **Genel:** butonlarda 0,15 sn renk/gölge geçişi ve basınca 1px iniş; lobi butonlarında hover gölgesi; menü bağlantısı ve hızlı işlemlerde hafif kayma; sayfa geçişinde 0,22 sn belirme; ince yeşil kaydırma çubukları; form alanlarında hover kenarlığı. Hareket azaltma tercihinde tüm animasyonlar kapanır. Ağır arka plan veya efekt yok.
- **Durum ekranları:** yükleniyorken kart biçiminde iskelet (yeşil–krem shimmer); boş/hata durumunda açık yeşil panel, ikon, kısa açıklama ve gerekiyorsa "Tekrar dene".
- **Sayfa başlıkları:** `.page-title` (clamp 1,75–2,25rem) + alt başlık; kart başlığında sağda "Tüm hedefler", "Gelişim" gibi küçük bağlantılar (`.card-link`).
- **İstatistik kartı (`StatTile`):** krem/açık yeşil küçük kart, solda yuvarlatılmış ikon kutusu (seri kartlarında ahşap ton), kalın değer, küçük etiket; hover'da 1px yükselme.
- **Çubuk grafik:** yeşil çubuklar, en iyi gün ahşap, bugün koyu iç çerçeve; haftalıkta gün adı ve dakika, aylıkta 5 günde bir gün numarası; ekran okuyucu için gizli tablo.
- **Seri göstergesi:** krem daire içinde alev (seri varsa ahşap), "n günlük seri", "En uzun seri", "Bugünkü seri ilerlemesi x/10 dk" çubuğu (eşik dolunca ahşap); eşik dolunca bir kez büyüme + halka animasyonu.
- **Ana sayfa:** karşılama kartının orman illüstrasyonu üzerinde yarı saydam koyu yeşil iki küçük kutu (Bugünkü odaklanma, Bugünkü hedefler); haftalık grafik ve seri kartı gerçek veriyle; "Demo" etiketleri ve demo notu kaldırıldı.
- **Hedefler:** solda "Bugün" özeti (tamamlama çubuğu + Bekleyen/Yaklaşan/Tamamlanan sayıları), sağda yeni hedef (metin + tarih); altta bölümlü filtre (sayaçlı) ve tarih grupları (Bugün/Yarın/tarih; geçmiş günler "Geçmiş" etiketi). Hedef satırı: onay kutusu, başlık (tamamlanınca üstü çizili), düzenle (kalem) ve sil ikonları; düzenlemede satır içi başlık + tarih.
- **Gelişim:** 6 istatistik kartı; Haftalık/Aylık bölümlü geçişli grafik kartı; seri kartı; hedef tamamlama (çubuk + son 7 gün kutucukları); son oturumlar listesi (tarih, saat aralığı, lobi, süre, durum).
- **Takvim:** krem gün hücreleri, çalışma yoğunluğu 4 yeşil ton (en koyu tonda krem yazı), bugün ahşap çerçeve, seçili gün yeşil dış çizgi, 10 dk+ günlerde sağ üstte küçük alev, hedef sayısı rozeti (hepsi tamamsa koyu yeşil); altında ton açıklaması. Sağda seçilen gün paneli. Mobilde tek sütun.
- **Profil istatistikleri:** 5 küçük istatistik kartı; Profilim'de tam genişlik kart + "İstatistiklerimi kimler görebilir" seçici; profil penceresinde iki sütun. Paylaşılmıyorsa kısa açıklama metni.

## 18. Final UI/UX polish — sadelik ve metin kuralları (2026-12-03)

**Durum: UYGULANDI (kod) — tarayıcıda incelenmedi.** Sage & Wood paleti ve düzenler korundu; amaç yapay zekâ şablonu hissini azaltmak.

**Metin kuralları (bundan sonra da geçerli):**
- Sayfa başlığının altına açıklama cümlesi konmaz; başlık yeterlidir. Kart başlıkları kısa ve doğal ("Bu hafta", "Günlük seri", "Son oturumlar").
- Başlığı tekrar eden, yeni bilgi vermeyen veya motivasyon amaçlı cümle yazılmaz; ünlem ve dekoratif emoji kullanılmaz. Boş durumlar tek kısa cümle ("Bugün için hedef yok.").
- Gerekli ama sürekli görünmesi gerekmeyen açıklamalar **bilgi ikonu** (`InfoTooltip`) ile verilir; yalnızca açıklama gerektiren kavramlarda (seri, çalışılan gün, günlük ortalama, takvim renkleri, filtre kuralları, yaklaşık durum, rol beyanı, odak/mola). Her başlığa eklenmez.
- Hata, doğrulama, gizlilik ve güvenlik metinleri ekranda kalır, ama kısa yazılır.
- Sınırlar ipucu cümlesi yerine etiketin yanında küçük yazıyla: "(en fazla 3)".

**Bilgi ikonu:** 18px daire, 1,5px soluk çerçeve, ortada "?"; hover/açıkken koyu yeşil. Balon koyu yeşil zemin (`--color-text`), krem yazı, 0,8125rem, en fazla 260px genişlik, küçük köşe; ikonun altında (yer yoksa üstünde), ekran kenarında içeri kayar.

**Görsel hiyerarşi ve yüzeyler:**
- Sayılar ön planda: istatistik değerleri 1,375rem / 700 ve eşit genişlikli rakam; etiketler 0,8125rem soluk renk, kalın değil. Kart başlıkları 1,0625rem / 650.
- Daha az gölge ve çerçeve: kart gölgesi hafifletildi; kart içindeki istatistik kutuları çerçevesiz düz zemin.
- Daha az hareket: kart, hızlı işlem, menü ve takvim hücrelerinde hover kayması/yükselmesi yok; yalnızca renk değişimi. Sayfa geçişi belirmesi ve tek seferlik seri kutlaması kaldı (hareket azaltmada kapanır).
- Butonlar: birincil = dolu koyu yeşil; ikincil = krem, çerçeveli; **tehlikeli** = ahşap koyu çerçeve ve yazı (hover'da dolu) — "Lobiden ayrıl"; silme ikonları ve "Engelle" hover/renkte ahşap koyu.
- Aktif menü: açık zemin + ahşap şerit (masaüstünde solda, mobilde altta).

**Mobil:** içerik kenar boşluğu 12px, sayfa aralığı 14px, kart iç boşluğu 16px (≤ 480px); takvim hücreleri kare ve en az 40px, hedef sayısı küçük nokta, alev köşede küçük; Hedefler üst kartı tek sütun; bilgi balonları ekran içinde.
