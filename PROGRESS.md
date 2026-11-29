# StudyCircle — İlerleme

Son güncelleme: 2026-12-03

## Mevcut Durum

**FİNAL TESLİM (2026-12-03):** proje tamamlandı ve yayında.
- Canlı uygulama: https://studycircle-bice.vercel.app/ (Vercel; kullanıcı kurdu). Canlı site testleri **10/10 başarılı** (kullanıcı bildirimi).
- Geliştirme reposu: https://github.com/patatesyermisin/studycircle (`origin/main`). Hackathon reposu: https://github.com/ODTU-KALTEV/batuhan-mutlu (`hackathon` remote'u; yerel `hackathon-release` branch'inden `main`'e normal push).
- Son geliştirme commit'i `7f4706b`; hackathon reposuna ilk aktarım `da3e6b1` (organizasyonun `cae2d63` başlangıç commit'iyle birleştirme). Final teslim commit'i: "Finalize hackathon submission and documentation" (hash rapordadır).
- README jüriye yönelik yeniden yazıldı (canlı demo, problem, özellikler, teknolojiler, kurulum, sınırlamalar). Son güvenlik kontrolü: tüm tablolarda RLS, `anon` izni yok, frontend yalnızca publishable anahtar, `npm audit` 0 açık, geçmişte gerçek gizli bilgi yok.
- Hackathon sunumu `presentation/` klasöründe (`StudyCircle_Gorsel_Sunum.pdf`, `StudyCircle_Gorsel_Sunum.pptx`); README'nin en üstünden bağlantılı. README'ye proje amacı ile iş modeli/gelecek vizyonu (mevcut özellik değil, plan) eklendi.
- Bilinen prototip sınırlamaları README'de ve aşağıdaki "Eksiklikler ve Bilinen Sorunlar" bölümünde.

Aşağıdaki maddeler geliştirme sürecinin tarihsel kaydıdır.

Ana sayfa (dashboard) ve temel navigasyon kodlandı. Tasarım kaynağı `DESIGN.md` ve onaylı referans `docs/design/dashboard-reference.png`. Tüm veriler örnek (demo) veridir. Ana sayfa dışındaki menü bölümleri henüz geliştirilmedi, "önizleme" ekranı gösteriyor.

Supabase bağlantı altyapısı hazırlandı ve gerçek projeye bağlantı test edildi (Auth servisine erişim başarılı).

Supabase Auth ile gerçek hesap sistemi kodlandı: kayıt, giriş, çıkış, oturum koruma. Oturum yoksa yalnızca giriş/kayıt ekranı açılıyor. Kullanıcı farklı hesaplarla kayıt, giriş, çıkış ve F5 sonrası oturum korunmasını manuel olarak test etti; başarılı.

Kullanıcı profilleri (`profiles`) ve kalıcı hedefler (`goals`) tamamlandı. SQL migration'lar kullanıcı tarafından Supabase SQL Editor'da başarıyla uygulandı. Bugünkü Odak kartı Supabase'e bağlı; kullanıcı kalıcı hedef sisteminin manuel testlerinin tamamının başarılı olduğunu bildirdi.

**Gerçek zamanlı çalışma lobileri tamamlandı** (lobi oluşturma/listeleme, katılma/ayrılma, davet kodu, canlı katılımcılar, kişisel çalışma/mola sayacı, kalıcı çalışma geçmişi). Üç SQL migration kullanıcı tarafından Supabase'de uygulandı (`pg_cron` etkin, Realtime "Allow public access" kapalı). İki hesaplı manuel testler başarılı. Doğrudan API güvenlik testleri ve eşzamanlı kapasite testleri **henüz yapılmadı**.

**Canlı lobi sohbeti tamamlandı** (gerçek zamanlı, kalıcı, düz metin; açılıp kapanan panel; son 50 mesaj + yalnızca yeni mesajları çekme; spam engeli; günlük temizlik). SQL migration kullanıcı tarafından Supabase'de uygulandı; iki hesaplı 10 manuel test başarılı. Otomatik temizliğin gerçekten çalışması, doğrudan API güvenliği, eşzamanlı gönderim ve bağlantı kesintisinde eksik mesaj alma **henüz test edilmedi**.

**Arkadaşlık ve profil özelleştirme sistemi kodlandı** (profil düzenleme, 10 hazır avatar, profil fotoğrafı, ülke ve bayrak, biyografi, kullanıcı araması, arkadaşlık istekleri, arkadaşların yaklaşık durumu, arkadaşın açık lobisine katılma, lobi/sohbetten profil açma). **Arkadaşlık ve profil sistemi tamamlandı** (kullanıcı bildirimi, 2026-11-29): iki SQL migration Supabase'de uygulandı, kontrol sorgusu beklenen değerleri verdi (`4`, `1`, `3`, `true`, `12`, `false`, `false`, `249`). Profil ve fotoğraf testleri 10/10, arkadaşlık testleri 13/13, otomatik güncelleme testleri 5/5 başarılı; canlı durum ve lobi entegrasyonu genel olarak başarılı. Profil fotoğrafları, görünen adlar, arkadaş durumları, lobi ve sohbet verileri sayfa yenilemeden güncelleniyor. Eşzamanlılık, doğrudan API güvenliği ve Storage temizliği testleri ayrıca bildirilmedi (yapılmamış sayılır).

**Özel mesajlaşma (DM), engelleme ve şikâyet çalışıyor** (2026-11-29): yalnızca karşılıklı arkadaşlar arasında bire bir mesaj, anlık iletim, kalıcı geçmiş, okunmamış sayısı, herkese açık lobi daveti, engelleme ve şikâyet. Kullanıcı SQL migration'ı Supabase'de uyguladı; kontrol sorgusu 9/9. Kullanıcı testleri (2026-11-29): DM mesajlaşma 10/10, masaüstü kaydırma başarılı, engelleme ve şikâyet 12/12, lobi daveti 6/6. Doğrudan API güvenliği, eşzamanlılık, bağlantı kesintisi ve mobil testleri doğrulanmadı.

**Çalışma süresi hatası — KONTROL EDİLDİ (2026-12-02):** Kodda veri kaybı bulunamadı; kod düzeltmesi gerekmedi (ayrıntılar "Final geliştirme" bölümünde). Yeni istatistikler kesilen oturumların odak aralıklarını da sayar. Gerçek veritabanı kayıtlarıyla doğrulama "Final geliştirme" manuel testlerinde yapılacak. (Önceki durum: 2026-11-30'da ertelenmişti.)

**Sohbet fotoğrafları çalışıyor** (2026-11-29; lobi sohbeti ve DM): soru fotoğrafı göndererek yardım isteme. Kullanıcı `20261129120000_chat_images.sql` dosyasını inceledi ve Supabase'de uyguladı; kontrol sorgusu 14/14. Manuel testler 20/20 başarılı (lobi 7/7, DM 8/8, genel 5/5). İleri API güvenliği, eşzamanlılık, yükleme hız sınırını atlatma, gerçek Storage temizliği, EXIF doğrulaması, fotoğraf şikâyet kanıtları ve mobil testleri doğrulanmadı.

**Yayın öncesi eksiklikler (korunuyor):** fiziksel Storage temizliği (Edge Function), içerik moderasyonu, lobi sohbeti mesaj şikâyeti, gerçek dosya içeriği doğrulaması.

**Gelişmiş profil ve global lobi filtreleme KODLANDI (2026-11-30) — inceleme ve test bekliyor.** İki yeni SQL migration hazır, Supabase'de HENÜZ UYGULANMADI; manuel testler yapılmadı. Ayrıntılar: "Gelişmiş profil ve global lobi filtreleme" bölümü.

**Ertelenenler (kullanıcı kararı, 2026-11-30; silinmedi):** çalışma süresi hatası (kod incelemesi yapıldı, veritabanı teşhisi bekliyor) ve gerçek istatistik/gelişim/ustalık/seri sistemi.

**Güncelleme (2026-12-01):** iki migration kullanıcı tarafından uygulandı (kontrol 12/12; genel işlevsel testler çalışıyor). Ardından seçim bileşenleri, üniversite/bölüm katalogları ve lobi konu etiketleri kodlandı; yeni migration `20261201100000_catalogs_and_topic_tags.sql` HENÜZ UYGULANMADI.

**Güncelleme (2026-12-01, devam):** katalog migration'ı uygulandı (kontrol 11/11), manuel testler 14/14 başarılı. Lobi kartında kurucu profili kodlandı; `20261201110000_room_owner_profile.sql` HENÜZ UYGULANMADI.

**Güncelleme (2026-12-02):** kurucu profili migration'ı uygulandı, testler 5/5 başarılı. Final geliştirme (gerçek istatistikler, günlük seri, Hedefler, Gelişim, Takvim, profil istatistikleri, arayüz toparlama, demo verilerin kaldırılması) kodlandı; `20261202100000_study_stats.sql` HENÜZ UYGULANMADI. Çalışma süresi hatası kontrol edildi: kodda veri kaybı bulunamadı (ayrıntı "Final geliştirme" bölümünde). Profil/filtre/katalog/kurucu işleri ve final geliştirme commit edilmedi ("Git durumu" bölümü).

**Güncelleme (2026-12-03):** istatistik migration'ı uygulandı (kontrol 8/8), final geliştirme manuel testleri 11/11 başarılı. Final UI/UX polish kodlandı (yalnızca arayüz; tarayıcıda incelenmedi). Commit bekleyen gruplar: A) profil/filtre/katalog/kurucu, B) final geliştirme, C) UI polish.

**Güncelleme (2026-12-03, devam):** kullanıcı arayüzü onayladı; üç grup tek commit olarak kaydedilip `origin/main`'e push edildi ("Commit ve push" bölümü). Yeni tasarım/özellik değişikliği planlanmadı.

**Güncelleme (2026-12-03, final):** commit `7f4706b` `origin/main`'e push edildi; hackathon reposuna `da3e6b1` ile aktarıldı (README çakışmasında StudyCircle README'si korundu; yazarlar ve organizasyonun başlangıç commit'i korundu). Uygulama Vercel'de yayında, canlı testler 10/10. Final dokümantasyon commit'i yapıldı ve iki repoya push edildi.

**Sıradaki görev:** yok — final teslim tamamlandı. Yeni geliştirme planlanmadı.

**İleride değerlendirilecek (karar verilmedi):** sohbette PDF paylaşımı (fotoğraf paylaşımı kodlandı).

**Ürün kararı değişikliği (2026-11-28):** Türkiye Çalışma Ormanı haritası iptal edildi. Arkadaşlık aşamasında profil görüntüleme, profil özelleştirme, avatar, biyografi ve isteğe bağlı ülke seçimi geliştirilecek (henüz kodlanmadı).

Güncel geliştirme sırası (2026-11-29; 2026-11-30'da çalışma süresi hatası ve istatistik ertelendi, gelişmiş profil ve global lobi öne alındı): çalışma süresi hatası → istatistik/gelişim/ustalık/seri → gelişmiş profil → global lobi arama ve filtreleme → nihai arayüz → güvenlik/moderasyon/Storage temizliği/performans → yayınlama → hackathon sunumu (ayrıntılar "Sonraki Görevler"). Rozet şimdilik kapsam dışı.

Son geliştirme commit'i: `7f4706b` (Implement profiles, filters, statistics and UI polish); öncesi `b964d59`.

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
| 2026-11-28 | Canlı lobi sohbeti: SQL migration + sohbet paneli + inceleme düzeltmeleri (ayrıntılar aşağıda) | `bbab7f9` |
| 2026-11-28 | Ürün kararları kaydedildi: Türkiye Çalışma Ormanı haritası iptal; arkadaşlık aşamasının kapsamı (profil, avatar, biyografi, isteğe bağlı ülke) | `bbab7f9` |
| 2026-11-28 | Sohbet migration'ı kullanıcı tarafından Supabase'de uygulandı; iki hesaplı 10 manuel test başarılı | — |
| 2026-11-28 | Arkadaşlık ve profil özelleştirme: 2 SQL migration + Storage + Profilim, profil penceresi, Arkadaşlar sayfası, entegrasyonlar (ayrıntılar aşağıda) | `bfe493e` |
| 2026-11-29 | Arkadaşlık/profil migration'ları kullanıcı tarafından uygulandı; kontrol sorgusu başarılı. Manuel testler: profil/fotoğraf 10/10, arkadaşlık 13/13, otomatik güncelleme 5/5 başarılı | — |
| 2026-11-29 | Otomatik yenileme: ana sayfa arkadaş kartı, profil önbelleği, sohbet gönderen adı (F5 gerektirmeden; SQL değişmedi) | `bfe493e` |
| 2026-11-29 | Özel mesajlaşma (DM), engelleme, şikâyet: SQL migration + Mesajlar sayfası + entegrasyonlar (ayrıntılar aşağıda) | `0285eb9` |
| 2026-11-29 | DM migration'ı kullanıcı tarafından uygulandı; kontrol sorgusu 9/9; DM mesajlaşma 10/10, masaüstü kaydırma, engelleme ve şikâyet 12/12, lobi daveti 6/6 başarılı | — |
| 2026-11-29 | DM konuşma düzeni: ekran yüksekliğine sabit panel, yalnızca mesaj ve konuşma listesi kayar (WhatsApp tarzı) | `0285eb9` |
| 2026-11-29 | Sohbet fotoğrafları (lobi + DM): SQL migration + Storage + ortak bileşenler + inceleme düzeltmeleri (ayrıntılar aşağıda) | `b964d59` |
| 2026-11-29 | Fotoğraf migration'ı kullanıcı tarafından uygulandı; kontrol sorgusu 14/14; manuel testler 20/20 (lobi 7/7, DM 8/8, genel 5/5) | — |
| 2026-11-30 | Gelişmiş profil (roller, eğitim, iş, diller, görünürlük) + lobi çalışma dili + global arama, filtreler ve katılımcı dağılımları: 2 SQL migration + arayüz (ayrıntılar aşağıda) | — |
| 2026-12-01 | Gelişmiş profil ve global lobi migration'ları kullanıcı tarafından uygulandı; kontrol 12/12; genel işlevsel testler çalışıyor | — |
| 2026-12-01 | Ortak aranabilir seçim bileşeni, üniversite (300) / bölüm (81) katalogları, lobi konu etiketleri (60): 1 SQL migration + arayüz | — |
| 2026-12-01 | Katalog migration'ı kullanıcı tarafından uygulandı; kontrol 11/11; manuel testler 14/14 başarılı | — |
| 2026-12-01 | Lobi kartında ve lobi ekranında tıklanabilir kurucu (avatar + ad → ortak profil penceresi): 1 küçük SQL migration + arayüz | — |
| 2026-12-02 | Kurucu profili migration'ı kullanıcı tarafından uygulandı; manuel testler 5/5 başarılı | — |
| 2026-12-02 | Final geliştirme: gerçek istatistikler, günlük seri, Hedefler/Gelişim/Takvim sayfaları, profil istatistikleri (paylaşım ayarı), demo verilerin kaldırılması, arayüz toparlama: 1 SQL migration + arayüz | — |
| 2026-12-03 | İstatistik migration'ı kullanıcı tarafından uygulandı; kontrol 8/8; final geliştirme manuel testleri 11/11 başarılı | — |
| 2026-12-03 | Final UI/UX polish: metin sadeleştirme, `InfoTooltip`, görsel hiyerarşi, hafif gölge/hareket, tehlikeli işlem stili, aktif menü şeridi, mobil düzen (kullanıcı arayüzü onayladı) | `7f4706b` |
| 2026-12-03 | Gelişmiş profil, global filtreler, kataloglar, kurucu profili, istatistikler/seri/Hedefler/Gelişim/Takvim ve UI polish tek commit olarak kaydedildi ve `origin/main`'e push edildi | `7f4706b` |
| 2026-12-03 | Hackathon reposuna aktarım: `hackathon-release` branch'inde organizasyonun başlangıç commit'iyle (`cae2d63`) birleştirme, normal push | `da3e6b1` |
| 2026-12-03 | Vercel yayını (kullanıcı); canlı site testleri 10/10 başarılı | — |
| 2026-12-03 | Final teslim: README (jüri için), PROGRESS/PROJECT_CONTEXT yayın bilgileri, son güvenlik kontrolü; iki repoya push | `e737766` (hackathon: `0dff398`) |
| 2026-12-03 | Sunum eklendi (`presentation/` PDF + PPTX, içerik değiştirilmedi); README'ye sunum bağlantıları, yeni proje amacı, iş modeli ve gelecek vizyonu (gelecek planı olarak) | rapor |

### Commit ve push (2026-12-03, kullanıcı onayıyla)

Bekleyen üç grup (A: gelişmiş profil, global filtreler, kataloglar, kurucu profili; B: istatistikler, seri, Hedefler/Gelişim/Takvim; C: UI/UX polish) **tek commit** olarak kaydedildi: `Implement profiles, filters, statistics and UI polish`. Ayrı commit yapılmadı çünkü üç grup aynı dosyaları birlikte değiştiriyor (ör. `PROGRESS.md`, `CLAUDE.md`, `ProfileDialog.jsx`, `rooms.css`, `roomsApi.js`, `friendsApi.js`, `ProfileDetailsForm.jsx`, `CreateRoomForm.jsx`, `RoomFilters.jsx`) ve kısmi staging ile güvenli ayrım yapılamazdı; commit gövdesinde üç grup ayrı başlıklarla yazılı. Commit öncesi `npm run lint` hatasız, `npm run build` başarılı; `.env.local`, `node_modules`, `dist` commit dışı (`.gitignore`); hazırlanan dosyalarda gizli bilgi taraması değer yazdırılmadan yapıldı. Push: `origin` (`main`), force push yok. Commit hash'i bu dosyaya kendisi yazılamadığı için rapordadır; bir sonraki güncellemede eklenecek.

**Kullanıcı bildirimi (2026-12-03):** mevcut arayüz onaylandı; şimdilik başka tasarım/özellik değişikliği yapılmayacak. "Final UI/UX polish" tarayıcı kontrol listesinin maddeleri ayrıca raporlanmadığı için işaretlenmedi.

### Final UI/UX polish (2026-12-03)

**Durum:** kodlandı; `npm run lint` hatasız, `npm run build` başarılı (yalnızca önceki 500 kB parça uyarısı). **Gerçek tarayıcıda incelenmedi** — görsel değişiklikler test edilmiş sayılmaz. Veritabanı, migration, RPC/API mantığı değişmedi; yeni paket, polling veya kanal yok. Commit yok. (Önceki görev ECONNRESET ile yarıda kalmıştı; tamamlanan kısımlar korunarak sürdürüldü.)

Önceki adım: istatistik migration'ı uygulandı, veritabanı kontrolü 8/8, manuel testler 11/11 başarılı (kullanıcı bildirimi).

**Yeni ortak bileşen — `InfoTooltip`** (`src/components/InfoTooltip.jsx` + `.css`): daire içinde "?"; fareyle üzerine gelince açılır, tıklama/dokunma açık tutar; Enter/Space ile açılır, Escape ve dışarı tıklama kapatır (açık `<dialog>` içinde Escape yalnızca balonu kapatır); içerik `role="status"` ile bildirilir, buton `aria-expanded` taşır; balon `position: fixed` ile ekrana göre konumlanır ve ekran içinde kalır (kart taşması kesmez, dialog içinde de çalışır); dokunmatik için genişletilmiş dokunma alanı. Ortak metinler `src/lib/statsCopy.js`.

**Kaldırılan gereksiz açıklamalar:**
- Sayfa alt başlıkları: Ana sayfa ("Bugün de hedeflerine bir adım daha yaklaşalım."), Çalışma Odaları, Hedefler, Gelişim, Takvim, Arkadaşlar, Mesajlar, Profilim; giriş/kayıt alt başlıkları ("Çalışma arkadaşların seni bekliyor.", "Birlikte çalışmaya başlamak için birkaç bilgi yeterli."). Giriş başlığı "Giriş yap" oldu; marka sloganı korundu.
- Grafik altyazıları (haftalık/aylık), "En çok çalıştığın gün" cümlesi kısaltıldı, boş durum metinleri kısaltıldı (ana sayfa, Hedefler, Gelişim, arkadaşlar), Hedefler sayfasında filtre sayılarını tekrar eden özet kartı (Bekleyen/Yaklaşan/Tamamlanan), lobi oluşturmada konu etiketi ve çalışma dili ipuçları (sınır etiket metnine "en fazla 3" olarak taşındı), dil seçimi ipucu, kullanıcı adı ipucundaki "Arkadaşların seni bu adla bulur.", katalog alanı ipucu kısaltıldı, "Sınıf / dönem bilgisi:" ve "Eğitim seviyesi ve bölüm için geçerlidir." satırları (yerine "Seviye ve bölümü / Okulu / Sınıfı kimler görebilir" etiketleri), PlaceholderPage'deki eski demo cümlesi.
- Seri mesajları sadeleşti: "Bugünkü seri günü tamam!" → "Bugün seriye eklendi."; "Bugün için n dk kaldı."; ünlem kaldırıldı.

**Bilgi ikonuna taşınan açıklamalar:** günlük seri (ana sayfa, Gelişim, istatistik kartları), çalışılan gün, günlük ortalama, "yalnızca odak süresi; molalar dahil değil" (Gelişim başlığı, ana sayfa "Bu hafta", lobi sayacındaki "Bugün toplam"), takvim renkleri ve alev işareti, lobi filtrelerinin eşleşme ve gizlilik kuralları, arkadaş durumlarının yaklaşık olması, Hedefler listesinin kapsamı (son 90 gün + gelecek), rollerin kullanıcı beyanı olması (profil formu ve profil penceresi), sınıf görünürlük kuralı.

**Korunan bilgiler (bilerek kaldırılmadı):** hata ve yükleme mesajları, form doğrulamaları, ülke/biyografinin herkese görünür olduğu (kısaltıldı), istatistik paylaşımında "çalışma geçmişin gösterilmez" (kısaltıldı), ortaokul/lise gizlilik uyarısı (kısaltıldı), yeni profil bilgilerinin varsayılan gizli olduğu (kısaltıldı), davet kodu paylaşım uyarısı, şikâyet gizliliği, engelleme onayı, lobiden ayrılma onayı, avatar/fotoğraf ipuçları.

**Sayfa bazında görsel değişiklikler:**
- **Genel:** kart gölgesi hafifletildi (`--shadow-card`); kart başlığı 1,0625rem; dar ekranda kart iç boşluğu 16px ve köşe küçük; sayfa aralıkları dar ekranda 14px, içerik kenar boşluğu 12px; istatistik sayıları eşit genişlikli rakam; istatistik kartlarında hover hareketi ve gölge kaldırıldı, kart içinde çerçevesiz düz zemin (iç içe kart hissi azaldı); hızlı işlemler, menü bağlantıları ve takvim hücrelerindeki kayma/yükselme kaldırıldı; lobi butonlarındaki hover gölgesi kaldırıldı (yalnızca zemin rengi).
- **Menü:** aktif öğede ahşap şerit (masaüstünde solda, mobil yatay menüde altta).
- **Tehlikeli işlemler:** "Lobiden ayrıl" ahşap koyu çerçeveli/yazılı buton (hover'da dolu); hedef silme ikonu hover'da ahşap koyu; profil penceresinde "Engelle" ahşap koyu bağlantı.
- **Ana sayfa:** karşılama "Günaydın, Ad" (virgüllü), alt başlık yok; karşılama kartında "Şu an çalışıyorsun"; "Bu hafta" ve "Günlük seri" kart başlıkları + bilgi ikonu; arkadaş kartında "Tümü ›" kart bağlantısı.
- **Gelişim:** başlık + bilgi ikonu; özet kart etiketleri kısaldı (Toplam, Bu hafta, Bu ay…); grafik altyazısı yok; seri kartındaki açıklama bilgi ikonuna; "Son oturumlar"; hedef toplamı "Tüm zamanlar: x/y".
- **Hedefler:** tek üst kart (yeni hedef formu + bugünkü ilerleme, dar ekranda alt alta); liste başlığında bilgi ikonu; geçmiş grup başlıkları sakin renkte; grup sayaçları eşit genişlikli.
- **Takvim:** alt başlık yok; gösterge tek satır (Az → Çok + bilgi ikonu) ve aylık seri günü sayısı yan yana; seçilen günün çalışma süresi büyük sayı; dar ekranda kare hücreler (min 40px), hedef sayısı küçük noktaya dönüşür (ayrıntı panelde ve ekran okuyucu etiketinde), alev köşede küçük.
- **Çalışma Odaları / lobi:** alt başlık yok; filtre açıklaması "Filtreler" butonunun yanındaki bilgi ikonunda; lobi sayacında "Bugün toplam" + bilgi ikonu; "Konu açıklaması (etiket yoksa zorunlu)".
- **Arkadaşlar, Mesajlar:** alt başlıklar ve alt not kaldırıldı (not bilgi ikonuna). Mesajlar düzeni ekran yüksekliğine göre hesaplandığı için kaydırma davranışı değişmedi.
- **Profilim ve profil penceresi:** alt başlık yok; form ipuçları kısaldı; roller başlığında "(en fazla 3)" + bilgi ikonu; profil penceresinde rol etiketlerinin yanında bilgi ikonu; istatistik paylaşmayan kullanıcıda "Paylaşılmıyor."
- **Giriş/kayıt:** başlık altı boşluğu düzenlendi.

**Değiştirilen dosyalar:** yeni — `src/components/InfoTooltip.jsx`, `src/components/InfoTooltip.css`, `src/lib/statsCopy.js`; değişen — `src/App.css`, `src/index.css`, `src/styles/tokens.css` (yalnızca gölge), `src/components/Card.css`, `src/components/Sidebar.css`, `src/features/auth/AuthPage.jsx` + `.css`, `src/features/home/{HeroCard,WeeklyProgressCard,StreakCard,TodayFocusCard,FriendsSummaryCard}.jsx`, `src/features/home/QuickActions.css`, `src/features/stats/{StatTile,StreakMeter,ProfileStatsGrid}.jsx` + `stats.css`, `src/features/goals/GoalItem.jsx` + `goals.css`, `src/features/rooms/{CreateRoomForm,RoomFilters,RoomView,StudyControls}.jsx`, `src/features/rooms/{rooms.css,RoomView.css}`, `src/features/profile/{ProfileForm,ProfileDetailsForm,ProfileDetailsView,ProfileDialog,ProfileStatsCard}.jsx` + `ProfileDialog.css`, `src/pages/{HomePage,GoalsPage,ProgressPage,CalendarPage,RoomsPage,FriendsPage,MessagesPage,ProfilePage,PlaceholderPage}.jsx`, `src/pages/{GoalsPage,CalendarPage,ProfilePage}.css`.

**Manuel kontrol listesi (tarayıcıda; hiçbiri yapılmadı):**
- [ ] Bilgi ikonları: fareyle açılıp kapanıyor; tıklayınca açık kalıyor; Escape ve dışarı tıklama kapatıyor; Tab ile odaklanıp Enter ile açılıyor; ekran kenarındaki ikonlarda balon ekran içinde
- [ ] Profil penceresinde (dialog) rol bilgi ikonu açılıyor; Escape yalnızca balonu kapatıyor, ikinci Escape pencereyi kapatıyor
- [ ] Mobil (320–480px): yatay taşma yok; takvim hücreleri dokunulabilir; menüde aktif şerit altta; bilgi balonları ekran içinde; mesaj yazma alanı görünür
- [ ] Lobi sohbeti ve DM kaydırma davranışı eskisi gibi
- [ ] "Lobiden ayrıl", hedef silme ve "Engelle" diğer işlemlerden ayırt edilebiliyor
- [ ] Hareket azaltma tercihinde animasyon yok

**Bilinen eksikler:** tarayıcıda görsel inceleme yapılmadı; kaldırılan metinlere ait birkaç CSS kuralı (`*-subtitle`, `friends-note`, `room-filters-note`) dosyalarda kullanılmadan duruyor (zararsız); bilgi balonu kaydırma sırasında konumunu günceller ancak çok hızlı kaydırmada kısa gecikme olabilir; JS paketi ~688 kB (kod bölme yok).

### Git durumu ve commit bekleyen işler (2026-12-02 incelemesi)

Son commit hâlâ `b964d59` (fotoğraf paylaşımı). Aşağıdaki iki grup commit EDİLMEDİ (kullanıcı onayı bekleniyor):

**A) Tamamlanmış ve test edilmiş (gelişmiş profil, global lobi filtreleme, kataloglar, kurucu profili):**
- Migration'lar (dördü de kullanıcı tarafından Supabase'de UYGULANDI): `20261130100000_profile_details.sql`, `20261130100100_global_lobby_search.sql` (kontrol 12/12), `20261201100000_catalogs_and_topic_tags.sql` (kontrol 11/11), `20261201110000_room_owner_profile.sql`.
- Testler: gelişmiş profil ve filtreleme genel testleri başarılı; profil/katalog/filtre 14/14; kurucu profili 5/5.
- Dosyalar: `SearchableSelect`, `lib/catalog/*`, `profileOptions.js`, `roomFilters.js`, `selectOptions.js`, `textSearch.js`, `useRoomSearch.js`, `features/profile/ProfileDetails*`, `features/rooms/Room{Filters,Distributions,Owner,Topic}.jsx` ve değişen profil/lobi dosyaları (ayrıntılar aşağıdaki bölümlerde).

**B) Bu görev — final geliştirme (2026-12-02; kodlandı, SQL UYGULANMADI, test edilmedi):** aşağıdaki "Final geliştirme" bölümü.

### Final geliştirme: istatistikler, seri, Hedefler, Gelişim, Takvim ve arayüz (2026-12-02)

**Durum:** kodlandı; `npm run lint` hatasız, `npm run build` başarılı (yalnızca önceki 500 kB parça uyarısı). Tarih yardımcıları node testi 7/7 başarılı. Yeni migration `20261202100000_study_stats.sql` Supabase'de UYGULANMADI; manuel testler yapılmadı; commit/deploy yok.

**SQL kurulumu:** `supabase/migrations/20261202100000_study_stats.sql` (önceki tüm migration'lardan SONRA). Yeni tablo yok; uygulanmış migration'lar değiştirilmedi.

**Çalışma süresi hatası (ertelenen) — kontrol sonucu:** kodda veri kaybı bulunamadı. `leave_room` ve "Oturumu bitir" aynı `finalize_session` ile açık aralığı ayrılma anında kapatıyor; bağlantısı kopan oturum son sinyal anında kapanıyor ve o ana kadarki odak aralıkları kalıyor; sekme görünür olunca bağlantı sinyali zaten hemen gönderiliyor. İstatistikler oturum toplamlarını değil `study_intervals` odak aralıklarını saydığı için kesilen (interrupted) oturumların süresi de istatistiklere girer. Bu yüzden kod düzeltmesi YAPILMADI. Tek gerçek kayıp, onaylı kuralın sonucudur: 150 sn'den uzun bağlantı kesintisinde (uyku, dondurulmuş sekme) kopukluk süresi sayılmaz. Veritabanı teşhis sorguları önceki "Araştırma" bölümünde duruyor.

**İstatistiklerin veri kaynağı ve hesap:**
- Kaynak: `public.study_intervals` (yalnızca `kind = 'focus'`; molalar hiç sayılmaz) ve `public.goals`. Her aralık bir kez sayılır (oturum toplamları kullanılmaz → aktif/tamamlanmış çift sayım yok). Aktif oturumun açık aralığı bağlantı sinyali tazeyse (150 sn) şimdiye kadar, değilse son sinyale kadar sayılır.
- Gün sınırları: tarayıcının IANA saat dilimi (`Intl…timeZone`) sunucuya gönderilir; geçersizse UTC. Gece yarısını aşan aralık iki güne bölünür. Hafta pazartesi başlar.
- Tek RPC `get_my_study_stats(p_time_zone)`: bugün, bu hafta, bu ay, toplam, çalışılan gün (≥ 60 sn), günlük ortalama (toplam / çalışılan gün), tamamlanan ve toplam hedef, mevcut ve en uzun seri, son 30 gün günlük süreler, son 30 gün hedef tamamlama, son 10 oturum (tarih, saat, odak/mola, lobi adı, durum), istatistik paylaşım ayarı. Kart başına sorgu yok. Takvim: `get_my_study_days(from, to, tz)` (≤ 62 gün, ay başına tek istek).
- Yenileme: sayfa açılışında, sekmeye dönüşte ve lobi/oturum durumu değişince (ana sayfa, Gelişim). Polling/kanal yok.

**Günlük seri:** seri günü = o gün ≥ 10 dk (600 sn) odak (aynı gündeki tüm oturumlar toplanır, gün bir kez sayılır, mola hariç). Mevcut seri: bugün eşik dolduysa bugünden, dolmadıysa dünden geriye ardışık seri günleri — bugün henüz çalışılabildiği için dünkü seri sıfırlanmaz; bir tam gün atlanınca biter. En uzun seri tüm geçmişten (ardışık gün adaları). Ayrı tabloda saklanmaz; her istekte kayıtlardan hesaplanır (F5/çıkış sonrası kaybolmaz, eski gerçek geçmiş dahil). Arayüz: alev, "n günlük seri", "En uzun seri", "Bugünkü seri ilerlemesi x/10 dk" çubuğu; eşik dolunca tek seferlik küçük kutlama animasyonu.

**Ana sayfa:** demo veriler kaldırıldı (`src/lib/demoData.js` ve `DemoBadge` silindi). Karşılama kartında bugünkü gerçek odak süresi ve bugünkü hedef ilerlemesi; Bugünkü Odak (+ "Tüm hedefler"); öne çıkan lobi; hızlı işlemler; bu haftanın (Pzt–Paz) gerçek çalışma grafiği (+ "Gelişim"); gerçek seri kartı; arkadaş durumları. Veri yoksa 0 / boş durum.

**Gelişim sayfası:** 6 özet kartı (toplam, bu hafta, bu ay, günlük ortalama, mevcut seri, en uzun seri); Haftalık/Aylık geçişli grafik (son 7 / son 30 gün); seri kartı; hedef tamamlama (seçili aralık + son 7 gün kutucukları + tüm zamanlar); son 10 çalışma oturumu. Yalnızca kendi geçmişin.

**Hedefler sayfası:** mevcut `goals` tablosu ve RLS (yeni tablo yok). Tarihli yeni hedef, tamamla/geri aç, düzenle (başlık + tarih), sil (onaylı); filtreler Tümü/Bugün/Yaklaşan/Bekleyen/Tamamlanan (sayılarıyla); tarihe göre gruplar (Bugün, Yarın, tarih; geçmiş günler "Geçmiş" etiketiyle yeniden eskiye); bugünkü tamamlama yüzdesi çubuğu. Son 90 gün + gelecek (en fazla 500 kayıt). Değişiklikten sonra ana sayfadaki Bugünkü Odak sessizce yenilenir; ana sayfadaki değişiklikler sayfa açılınca görünür.

**Takvim sayfası:** pazartesiyle başlayan aylık ızgara; önceki/sonraki ay, "Bugün"; bugün ahşap çerçeveli; gün seçimi (tıklama veya ok tuşları); çalışma yoğunluğu yeşil tonlarla (0, < 10 dk, < 30 dk, < 60 dk, ≥ 60 dk) ve seri günlerinde küçük alev; günde hedef sayısı (tamamlanan/toplam). Seçilen gün paneli: çalışma süresi, seri günü etiketi, hedefler (tamamla/düzenle/sil), o güne hedef ekleme. Aynı `goals` ve `study_intervals` verileri.

**Profil istatistikleri:** Profilim'de "Çalışma istatistiklerim" (toplam, çalışılan gün, mevcut ve en uzun seri, tamamlanan hedef) ve "İstatistiklerimi kimler görebilir" (Yalnızca ben — varsayılan / Arkadaşlarım / Herkes; `set_my_stats_visibility`). Ortak profil penceresinde (arkadaşlar, lobi katılımcıları, kurucu, sohbet, DM, arama) aynı kart tasarımı. Gizliyse veya iki yönlü engel varsa `get_user_profile` → `stats` sunucuda null döner (veri gönderilmez); başkalarına günlük geçmiş, oturum veya saat bilgisi hiç gönderilmez. Başkasının serisi o kişinin son kullandığı saat dilimiyle hesaplanır (`profile_details.time_zone`).

**Arayüz toparlama (Sage & Wood korunarak):** butonlarda yumuşak geçiş ve basma hissi; lobi butonlarında hover gölgesi; hızlı işlemler ve menü bağlantılarında hafif hareket; sayfa geçişinde 0,22 sn belirme; ortak yükleniyor iskeletleri (shimmer), boş ve hata panelleri; kart başlığı bağlantıları; ince yeşil kaydırma çubukları; form alanı hover kenarlığı; yeni sayfa başlık sistemi (`.page-*`), bölümlü seçim (`.segmented`), istatistik kartları. Hareket azaltma tercihinde animasyonlar kapanır. Mevcut çalışan bileşenler baştan yazılmadı.

**Yeni / değişen SQL (`20261202100000_study_stats.sql`):** `private.profile_details` + `stats_visibility` (varsayılan `only_me`), `time_zone`; yeni `private.valid_time_zone`, `private.daily_focus`, `private.study_summary`, `private.profile_stats_json`; yeni RPC'ler `get_my_study_stats(text)`, `get_my_study_days(date, date, text)`, `set_my_stats_visibility(text)`; `get_user_profile` aynı imzayla `stats` eklendi.

**Değişen dosyalar:** yeni — `src/lib/statsApi.js`, `src/lib/dates.js`, `src/lib/statsView.js`, `src/hooks/useStudyStats.js`, `src/hooks/useGoalList.js`, `src/features/stats/{StatTile,StudyBarChart,StreakMeter,ProfileStatsGrid}.jsx` + `stats.css`, `src/features/goals/{GoalItem,GoalProgress}.jsx` + `goals.css`, `src/features/profile/ProfileStatsCard.jsx`, `src/pages/{GoalsPage,ProgressPage,CalendarPage}.jsx` + `.css`, `supabase/migrations/20261202100000_study_stats.sql`; değişen — `src/App.jsx`, `src/index.css`, `src/components/{Card.css,Icon.jsx,Sidebar.css}`, `src/features/home/{HeroCard,WeeklyProgressCard,StreakCard,TodayFocusCard}.jsx` + CSS, `QuickActions.css`, `src/pages/HomePage.jsx` + `.css`, `src/pages/ProfilePage.jsx` + `.css`, `src/features/profile/ProfileDialog.jsx`, `src/features/rooms/rooms.css`, `src/lib/{goalsApi,friendsApi}.js`, `src/hooks/useGoals.js`; silinen — `src/lib/demoData.js`, `src/components/DemoBadge.jsx` + `.css`.

**İnceleme düzeltmesi — DST (yaz/kış saati) güvenliği (2026-12-02; SQL hâlâ uygulanmadı):** `private.daily_focus` önceki taslakta başlangıç/bitişi yerel `timestamp`'e çevirip farkı oradan alıyordu; DST geçiş gününde bu ±1 saat hatalı süre üretir. Düzeltme (yalnızca uygulanmamış `20261202100000_study_stats.sql` değişti, başka özellik eklenmedi): yerel saat yalnızca aralığın değdiği günleri ve gün sınırlarını bulmak için kullanılır; her yerel gün `[D 00:00, D+1 00:00)` kullanıcının saat diliminde `timestamptz`'ye çevrilir (DST günü 23/25 saat olabilir) ve süre `timestamptz` farkıyla (gerçek geçen süre) hesaplanır. Gece yarısını aşan çalışma doğru günlere bölünür; parçaların toplamı gerçek süreye eşittir.

- **Doğrulama (Postgres çalıştırılmadı; aynı algoritma gerçek IANA saat dilimleriyle node'da simüle edildi, 6/6):** İstanbul normal gün 10:00–11:30 → 5400 sn; İstanbul 23:30–00:45 → 1800 + 2700 sn; Berlin yaz saati (29.03.2026) 01:30–03:30 yerel → 3600 sn (eski yöntem 7200); Berlin kış saati (25.10.2026) 01:30 CEST–02:30 CET → 7200 sn (eski 3600); Berlin 24.10 23:00 → 25.10 23:30 → 3600 + 88200 sn (25 saatlik gün; eski 84600); New York yaz saati (08.03.2026) 01:00–04:00 yerel → 7200 sn (eski 10800).
- **Ad uyumu kontrol edildi:** `public.study_intervals` (`user_id`, `kind`, `started_at`, `ended_at`), `private.heartbeats.last_seen_at`, `public.study_sessions` (`id`, `room_id`, `status`, `started_at`, `ended_at`, `focus_seconds`, `break_seconds`), `public.rooms.name`, `public.goals` (`user_id`, `is_completed`, `goal_date`), `public.user_blocks` (`blocker_id`, `blocked_id`), `private.profile_details` (`user_id`, `updated_at`), yardımcılar `require_uid`, `friend_relation`, `is_blocked_between`, `detail_visible`, `visibility_codes`, `profile_json`, `presence_status`, `public_room_of`, `profile_details_json` önceki migration'larla aynı adlarda.

**Salt okunur kontrol sorgusu (migration uygulandıktan sonra):**

DST bölünmesi (veri gerektirmez; `daily_focus` ile aynı gün sınırı ifadesi): `select extract(epoch from ((date '2026-03-30')::timestamp at time zone 'Europe/Berlin') - ((date '2026-03-29')::timestamp at time zone 'Europe/Berlin')) as yaz_gunu_sn, extract(epoch from ((date '2026-10-26')::timestamp at time zone 'Europe/Berlin') - ((date '2026-10-25')::timestamp at time zone 'Europe/Berlin')) as kis_gunu_sn;` → `82800, 90000` (23 ve 25 saatlik günler).

```sql
select
  (select count(*) from information_schema.columns where table_schema = 'private'
     and table_name = 'profile_details' and column_name in ('stats_visibility', 'time_zone')) as yeni_kolonlar,      -- 2
  (select count(*) from private.profile_details where stats_visibility <> 'only_me') as paylasan,                 -- 0
  has_function_privilege('anon', 'public.get_my_study_stats(text)', 'execute') as anon_istatistik,                -- false
  has_function_privilege('authenticated', 'public.get_my_study_stats(text)', 'execute') as auth_istatistik,       -- true
  has_function_privilege('authenticated', 'private.study_summary(uuid, text)', 'execute') as ozel_fonksiyon,      -- false
  private.valid_time_zone('Europe/Istanbul') as tz_gecerli,                                                       -- Europe/Istanbul
  private.valid_time_zone('Mars/Olympus') as tz_gecersiz,                                                         -- UTC
  (select count(*) from public.study_intervals where kind = 'break') >= 0 as mola_tablosu;                       -- true
```

Beklenen: `2, 0, false, true, false, Europe/Istanbul, UTC, true`. Kendi hesabınla karşılaştırma (bilgi amaçlı; SQL Editor'da `auth.uid()` yoktur, kullanıcı kimliğini elle yazın): `select private.study_summary('<KULLANICI_ID>', 'Europe/Istanbul');`

### Manuel kontrol listesi — Final geliştirme (SQL uygulandıktan sonra)

**Kullanıcı bildirimi (2026-12-03): 11/11 başarılı; veritabanı kontrolü 8/8.** (Aşağıdaki 11 madde bu bildirimle yapılmış sayılır.)

- [ ] Ana sayfada demo etiketi/örnek veri yok; karşılama kartında bugünkü odak süresi ve hedef ilerlemesi gerçek
- [ ] Lobide 3 dk çalış, 2 dk mola ver, lobiden ayrıl → ana sayfa/Gelişim'de bugünkü süre ≈ 3 dk (mola eklenmemiş); haftalık grafikte bugün
- [ ] 10 dk çalış → seri 1 gün, "10/10 dk", kutlama animasyonu bir kez; F5 ve çıkış/giriş sonrası aynı değerler
- [ ] Ertesi gün (çalışmadan) seri hâlâ görünür ("Seriyi sürdürmek için …"); bir gün tamamen atlanınca 0
- [ ] Gelişim: Haftalık/Aylık geçişi, 6 özet kartı, son oturumlarda tarih/saat/lobi adı/durum
- [ ] Hedefler: tarihli hedef ekle, düzenle (başlık + tarih), tamamla/geri aç, sil; filtre sayıları; Bugün/Yarın/Geçmiş grupları; ana sayfaya dönünce Bugünkü Odak güncel
- [ ] Takvim: ay geçişleri, Bugün butonu, ok tuşlarıyla gezinme, seçilen güne hedef ekleme ve tamamlama, çalışılan günler yeşil tonlu, 10 dk+ günlerde alev
- [ ] Profilim: istatistik kartları; paylaşım ayarı "Yalnızca ben" iken başka hesap profil penceresinde "paylaşmıyor" görür; "Arkadaşlarım" → yalnızca arkadaş görür; "Herkes" → herkes görür; engellenen kişi görmez
- [ ] Doğrudan API (başka hesapla): `supabase.rpc('get_my_study_stats', …)` yalnızca kendi verisini döner; `get_user_profile('<gizli kullanıcı>')` → `stats: null`
- [ ] Mobil (320–480px): grafikler, takvim ızgarası ve hedef satırları taşmıyor
- [ ] Gerileme: lobi sayacı, sohbet, DM, fotoğraf, arkadaşlık, profil, katalog ve filtreler çalışıyor

**Bilinen eksiklikler (final geliştirme):**
- İstatistikler her istekte tüm geçmişten hesaplanır (kullanıcı başına aralık sayısı küçük olduğu için prototipte yeterli); çok büyük geçmişte özet tablo gerekebilir.
- Başkasına gösterilen seri, o kişinin en son kendi istatistiklerini açtığı saat dilimiyle hesaplanır; hiç açmadıysa UTC.
- "Günlük ortalama" çalışılan günlerin ortalamasıdır (takvim günü ortalaması değil).
- Hedefler sayfası son 90 günü ve geleceği (en fazla 500 kayıt) gösterir; tamamlanma zamanı saklanmadığı için hedef istatistikleri hedefin tarihine göredir.
- Ana sayfadaki Bugünkü Odak, Hedefler/Takvim'de yapılan değişikliği sessiz yenilemeyle alır; iki sekme arasında anlık senkron yok.
- 150 sn'yi aşan bağlantı kesintisi süresi sayılmaz (onaylı kural).
- JS paketi ~690 kB (gzip ~195 kB); kod bölme yapılmadı.

### Lobi kartında kurucu profili (2026-12-01)

**Durum:** kodlandı; `npm run lint` hatasız, `npm run build` başarılı (yalnızca önceki 500 kB uyarısı). Yeni migration Supabase'de UYGULANMADI; manuel test yapılmadı; commit yok.

Önceki adım: katalog migration'ı uygulandı, veritabanı kontrolü 11/11; profil, katalog ve global lobi filtreleme manuel testleri 14/14 başarılı (kullanıcı bildirimi).

- Lobi kartında ve lobi ekranının üst bilgisinde kurucu **avatar + ad** olarak gösterilir; tıklayınca mevcut ortak profil penceresi açılır (`useProfileViewer().openProfile`). Lobiye katılmadan görüntülenebilir; tıklama "Katıl" işlemini tetiklemez (ayrı buton, `stopPropagation`).
- Profil penceresi değişmedi: gizlilik (`get_user_profile` görünürlük süzmesi), arkadaşlık, mesaj, engelleme ve şikâyet kuralları aynı.
- Avatar ve güncel ad mevcut profil önbelleğinden (`UserAvatar lookup`, `useUserProfile`): ekrandaki tüm kurucular tek toplu `profiles` sorgusuyla alınır; yeni zamanlayıcı veya kanal yok.
- **SQL:** `supabase/migrations/20261201110000_room_owner_profile.sql` (katalog migration'ından SONRA). `search_public_rooms` önceki sürümle birebir aynıdır (betikle kopyalandı), yalnızca her lobiye `owner_id` eklendi. Bu kimlik herkese açık lobilerde `rooms.created_by` olarak zaten okunabiliyordu; yeni bilgi açılmaz, özel lobiler yine dahil değil. Lobi ekranı mevcut `room_json.created_by` alanını kullanır (SQL gerekmedi). Migration uygulanmadan önce kartta kurucu adı düz metin olarak kalır.
- **Dosyalar:** yeni `src/features/rooms/RoomOwner.jsx`; değişen `RoomList.jsx`, `RoomView.jsx`, `rooms.css`, `src/lib/roomsApi.js`.

**Kontrol sorgusu (salt okunur):** `select position('''owner_id''' in pg_get_functiondef('public.search_public_rooms(text, jsonb)'::regprocedure)) > 0 as owner_id_var;` → `true`.

**Manuel kontrol listesi (hiçbiri henüz yapılmadı):**
- [ ] Açık lobiler kartında kurucunun avatarı ve adı görünüyor; tıklayınca profil penceresi açılıyor, lobiye katılınmıyor
- [ ] Kurucu arkadaş değilse yalnızca "Herkes" bilgileri; arkadaşsa "Arkadaşlarım" bilgileri ve "Mesaj gönder" görünüyor; engellenen kurucuda ayrıntı yok
- [ ] Lobi içinde üst bilgideki kurucu adı/avatarı tıklanınca profil açılıyor
- [ ] Kurucu avatarını/adını değiştirince kartta ~3 dk içinde (veya liste yenilenince) güncelleniyor
- [ ] Klavye: Tab ile kurucu butonuna gelinip Enter ile açılıyor; mobilde kart taşmıyor

### Seçim bileşenleri, kataloglar ve konu etiketleri (2026-12-01)

**Durum:** kodlandı; `npm run lint` hatasız, `npm run build` başarılı (yalnızca önceki 500 kB parça uyarısı). Katalog arama testi (node, gerçek kataloglarla) 15/15 başarılı. Yeni SQL migration Supabase'de UYGULANMADI; manuel testler yapılmadı; commit yok.

Önceki adım (gelişmiş profil + global lobi): kullanıcı iki migration'ı uyguladı, kontrol sorgusu 12/12, genel işlevsel testler çalışıyor (kullanıcı bildirimi). Bu görev kullanılabilirlik düzeltmeleridir.

**SQL kurulumu:** `supabase/migrations/20261201100000_catalogs_and_topic_tags.sql` (önceki iki migration'dan SONRA). Uygulanmış migration'lar değiştirilmedi. Katalog INSERT listeleri `src/lib/catalog/*.js` dosyalarından üretildi (anahtar çakışması kontrolüyle); katalog değişirse yeni migration gerekir.

**Geliştirilenler:**

- **Ortak seçim bileşeni `SearchableSelect`** (`src/components/`): tekli/çoklu seçim; liste en fazla ~280px ve kendi içinde kayar; 8'den uzun listelerde arama kutusu (Türkçe karakter ve büyük/küçük harf duyarsız, alternatif adlar dahil, `src/lib/textSearch.js`); seçili değer işaretli (✓); çoklu seçimde kaldırılabilir etiketler ve "n/3 seçildi"; dışarı tıklama, Escape ve Tab kapatır; ok tuşları, Home/End, Enter/Space; liste body'ye çizilir ve ekrana göre konumlanır (kartta kesilmez, yer yoksa yukarı açılır, mobilde ekran genişliğine sığar); grup başlıkları; "Listede yok: … olarak ekle".
- **Uygulandığı alanlar:** Profil — ülke, eğitim seviyesi, sınıf/dönem, bölüm, üniversite, diller (çoklu). Lobi oluşturma — konu etiketleri (çoklu, en fazla 3), kapasite, çalışma dili. Filtreler — konu, dil, ülke, üniversite, şirket, rol, eğitim seviyesi, sınıf, boş kapasite. Kısa ve düzgün çalışan kontroller değiştirilmedi: profildeki rol seçim etiketleri (10 seçenek, zaten görünür) ve "Kimler görebilir" seçicileri (3 seçenek) yerel `<select>` olarak kaldı.
- **Üniversite kataloğu** (`src/lib/catalog/universities.js` + `private.university_catalog`): **300 kurum — 189 Türkiye, 111 diğer ülkeler**; sabit anahtar, standart ad, ülke kodu, kısaltma ve alternatif adlar (ör. ODTÜ = METU = Orta Doğu Teknik Üniversitesi = Middle East Technical University). Eksiksiz veya resmî liste değildir; listede olmayan kurum elle eklenir.
- **Bölüm kataloğu** (`src/lib/catalog/departments.js` + `private.department_codes()`): **81 bölüm — 31 mühendislik, 50 diğer**; kurumdan kuruma değişen kısaltmalar alternatif ad (Bilgisayar Mühendisliği: CNG, CENG, CSE, CMPE…). Elle giriş mümkün.
- **Konu etiketleri** (`src/lib/catalog/topicTags.js` + `private.topic_tags`): **60 etiket, 5 kategori** (Temel dersler 11, Mühendislik bölümleri 13, Yazılım ve teknoloji 15, Mühendislik dersleri 11, Genel çalışma 10). Lobiye en fazla 3 etiket; etiketler lobi kartında ve lobi ekranında görünür. Serbest konu alanı "Özel konu açıklaması" olarak korundu (etiket seçilmediyse zorunlu); boşsa zorunlu konu metni etiket adlarından üretilir ve kartta tekrar gösterilmez. Eski lobiler etiketsizdir ve konu metniyle görünür.

**Arama ve eşleşme mantığı:**

- İstemci (seçim listeleri): ad + alternatif adlar normalleştirilir (küçük harf, ç/ğ/ı/ö/ş/ü ve aksanlar sadeleşir, noktalama boşluğa); sıralama: tam eşleşme → baştan → kelime başı → içerir (2+ karakter).
- Sunucu (ana arama kutusu, `search_public_rooms`): lobi adı ve konu metni (içerir); konu etiketleri ve alternatif adları (`private.normalize_search`; 3+ karakterde kelime başından, kısa terimlerde birebir — ör. "CNG", "EEE", "calc", "Matematik"); GÖSTERİLEN üniversite/şirket adları ve katalogdaki üniversite kısaltmaları (ODTÜ/METU).
- Üniversite profilde katalogdan seçilirse `university_id` saklanır, dağılım/filtre anahtarı `cat:<anahtar>` olur. Elle yazılan ad katalogdaki bir adla/kısaltmayla birebir eşleşirse sunucu otomatik bağlar; eşleşmezse serbest metin kalır. **Mevcut kayıtlar:** migration birebir eşleşen eski serbest metinleri katalog kaydına bağlar (standart ada çevirir); eşleşmeyenler aynen korunur, hiçbir kayıt silinmez.
- Konu filtresi: seçilen etiket lobinin etiketlerinden biriyse eşleşir. Üniversite filtresi katalog anahtarıyla. Şirketler: mevcut dinamik seçenekler (artık aranabilir liste).
- Değişmeyen kurallar: yalnızca "Herkes" bilgiler; ortaokul/lise okul ve sınıfı hiç; engel ilişkisi; küçük grup kuralı (kurum/sınıf: lobide ≥ 3 üye VE değerde ≥ 2 kişi; tam anonimlik değildir); özel lobiler hiçbir sonuçta yok. Konu etiketleri lobiye aittir, katılımcı profillerinden türetilmez.

**Yeni / değişen SQL:** yeni tablolar `private.university_catalog`, `private.topic_tags` (RLS açık, API rollerine izin yok); yeni fonksiyonlar `private.normalize_search`, `private.terms_match`, `private.match_university`, `private.department_codes`; `private.profile_details` + `university_id`, `department_id`; `public.rooms` + `topic_tags` (≤ 3); yeni `create_room(…, p_language, p_topic_tags text[])` (eski 5 ve 6 parametreli sürümler duruyor); aynı imzayla güncellenen `get_my_profile_details`, `update_my_profile_details` (yeni hata kodları `university_invalid`, `department_invalid`), `private.profile_details_json`, `private.room_json`, `search_public_rooms` (`topic_tag` filtresi, alias araması, `topic_tags` ve `topic_tag` seçenekleri). Yeni Realtime kanalı, polling veya lobi başına sorgu yok; kataloglar küçüktür (arama başına en fazla 300 + 60 satır taranır).

**Değişen dosyalar:** yeni — `src/components/SearchableSelect.jsx` + `.css`, `src/lib/textSearch.js`, `src/lib/selectOptions.js`, `src/lib/catalog/universities.js`, `src/lib/catalog/departments.js`, `src/lib/catalog/topicTags.js`, `src/features/rooms/RoomTopic.jsx`, `supabase/migrations/20261201100000_catalogs_and_topic_tags.sql`; değişen — `src/features/profile/ProfileForm.jsx`, `ProfileDetailsForm.jsx`, `ProfileDetailsView.jsx`, `src/features/rooms/CreateRoomForm.jsx`, `RoomFilters.jsx`, `RoomList.jsx`, `RoomView.jsx`, `rooms.css`, `src/lib/profilesApi.js`, `roomsApi.js`, `roomFilters.js`, `socialErrors.js`.

**Salt okunur kontrol sorgusu (migration uygulandıktan sonra):**

```sql
select
  (select count(*) from private.university_catalog) as universite,                                    -- 300
  (select count(*) from private.university_catalog where country_code = 'TR') as turkiye,             -- 189
  (select count(*) from private.topic_tags) as konu_etiketi,                                          -- 60
  cardinality(private.department_codes()) as bolum,                                                   -- 81
  private.match_university('ODTÜ') as odtu,                                                           -- tr-metu
  private.match_university('Middle East Technical University') as metu,                               -- tr-metu
  has_table_privilege('authenticated', 'private.university_catalog', 'select') as katalog_okuma,      -- false
  has_table_privilege('authenticated', 'private.topic_tags', 'select') as etiket_okuma,               -- false
  (select count(*) from information_schema.columns
     where table_schema = 'public' and table_name = 'rooms' and column_name = 'topic_tags') as etiket_kolonu, -- 1
  (select count(*) from pg_proc as p join pg_namespace as n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'create_room') as create_room_surumleri,               -- 3
  has_function_privilege('anon', 'public.create_room(text, text, text, integer, text, text, text[])', 'execute') as anon_olusturma; -- false
```

Beklenen: `300, 189, 60, 81, tr-metu, tr-metu, false, false, 1, 3, false`. Bilgi amaçlı: `select count(*) from private.profile_details where university is not null and university_id is null;` → katalogla eşleşmeyen (korunan) eski üniversite kayıtları.

### Manuel kontrol listesi — Seçim bileşenleri ve kataloglar (SQL uygulandıktan sonra)

Hiçbiri henüz yapılmadı.

- [ ] Ülke listesi açılınca ~280px yükseklikte, kendi içinde kayıyor; "turkiye", "ALMANYA" araması çalışıyor
- [ ] Escape ve dışarı tıklama kapatıyor; klavyeyle (Tab → Enter/↓ → ok tuşları → Enter) seçim yapılabiliyor
- [ ] Sayfanın altındaki seçimde liste yukarı açılıyor; kart kenarında kesilmiyor; 320–480px genişlikte ekran dışına taşmıyor
- [ ] Profil: "odtü" / "METU" aramasında Orta Doğu Teknik Üniversitesi çıkıyor; seç → Kaydet → F5 → korunuyor
- [ ] Profil: listede olmayan üniversite/bölüm yazıp "Listede yok … ekle" → kaydediliyor, "Elle eklendi" notu görünüyor
- [ ] Profil: elle "Orta Doğu Teknik Üniversitesi" yazıp ekle → kaydedince katalog kaydına bağlanıyor (not değişiyor)
- [ ] Bölüm: "CNG", "EEE", "ASE" aramaları ilgili bölümü buluyor; profil penceresinde bölüm adı görünüyor
- [ ] Diller: çoklu seçim, etiketlerdeki × ile kaldırma, 10 sınırı
- [ ] Lobi oluşturma: 3 konu etiketi seçilebiliyor, 4. seçilemiyor; özel açıklama boşken lobi oluşuyor ve kartta etiketler görünüyor; etiket ve açıklama yoksa uyarı
- [ ] Ana arama: "calc", "CNG", "eee", "matematik" (büyük/küçük, Türkçe karakter farkıyla) etiketli lobiyi buluyor; eski lobiler konu metniyle bulunuyor
- [ ] Konu filtresi: seçilen etiket lobinin etiketlerinden biriyse lobi çıkıyor; diğer filtrelerle birlikte çalışıyor
- [ ] Üniversite filtresi: ODTÜ ve METU yazan iki kullanıcı (3+ kişilik lobide, "Herkes") aynı değer olarak sayılıyor; tek kişiyse görünmüyor
- [ ] Gizlilik: "Arkadaşlarım" yapılan üniversite filtre seçeneklerinden ve sonuçlardan kalkıyor; özel lobi hiçbir aramada yok
- [ ] Gerileme: mevcut profil kayıtları duruyor; profil fotoğrafı, sohbet, DM, arkadaşlık ve çalışma sayaçları çalışıyor

**Bilinen sınırlamalar:**

- Kataloglar başlangıç listesidir; birçok kurum, bölüm ve ders eksiktir. Katalog güncellemesi yeni migration gerektirir (istemci ve sunucu listesi aynı tutulmalı).
- Elle girilen ad yalnızca katalogdaki bir adla/kısaltmayla **birebir** (normalleştirilmiş) eşleşirse bağlanır; yazım hatası veya kısmi ad eşleşmez.
- Kısaltmalar kurumlar arasında çakışabileceği için bazı iki harfli kısaltmalar eklenmedi veya yalnızca tek kuruma verildi (ör. "KU" yalnızca Koç Üniversitesi).
- Seçim listesi body'ye çizildiği için `<dialog>` içinde kullanılmamalıdır (şu an kullanılmıyor).
- Eski lobilerin serbest konu metni etiketlere dönüştürülmedi; konu filtresinde görünmezler (ana aramada konu metniyle bulunurlar).
- Migration uygulanmadan önce: yeni etiketli lobi oluşturulamaz (dil/etiket seçilmediyse eski RPC kullanılır), konu filtresi sunucuda yok sayılır.
- JS paketi büyüdü (~655 kB, gzip ~187 kB; kataloglar dahil); kod bölme yapılmadı.

### Gelişmiş profil ve global lobi filtreleme (2026-11-30)

**Durum:** kodlandı; `npm run lint` hatasız, `npm run build` başarılı (yalnızca önceki 500 kB parça uyarısı). SQL Supabase'de çalıştırılmadı, commit yapılmadı, manuel testler yapılmadı.

**İnceleme düzeltmeleri (kullanıcı incelemesi sonrası, 2026-11-30; SQL hâlâ uygulanmadı):** (1) üniversite, şirket ve sınıf değerleri için "lobide ≥ 3 üye" şartına ek olarak "değerde ≥ 2 kişi" şartı; dağılım, arama, filtre ve seçenekler aynı görünür kümeyi kullanır; tam anonimlik sağlamadığı belgelendi. (2) `search_public_rooms` içindeki `cleanup_stale_users(null)` kaldırıldı: pg_cron (`cleanup_stale_all`) dakikada bir aynı temizliği yapıyor; arama artık veritabanına yazmıyor. (3) Ülkenin herkese açık olduğu ve yaş doğrulaması olmadığı migration başlıklarında ve dokümanlarda açıkça yazıldı.

**SQL kurulum sırası (Supabase SQL Editor):**

1. `supabase/migrations/20261130100000_profile_details.sql` — `private.profile_details`, seçenek/normalleştirme yardımcıları, `get_my_profile_details`, `update_my_profile_details`, `get_user_profile` (yanıta `details` eklendi).
2. `supabase/migrations/20261130100100_global_lobby_search.sql` — `rooms.language`, `room_json` (dil), 6 parametreli `create_room`, `search_public_rooms`.

Önceden uygulanmış migration dosyaları değiştirilmedi. İkinci dosya birincinin fonksiyonlarını kullanır; sıra önemlidir. Migration uygulanmadan önce arayüz çökmez: profil ayrıntıları kartı hata mesajı gösterir, lobi listesi eski `list_public_rooms`'a düşer ("Filtreler için veritabanı kurulumu henüz tamamlanmadı"), dil seçilmeden lobi oluşturma eski RPC ile çalışır.

**Geliştirilenler:**

- **Profil verisi:** roller (en fazla 3; Öğrenci, Öğretmen, Akademisyen, Araştırmacı, Girişimci, Çalışan, CEO / Kurucu, Freelancer, Mezun, Diğer), eğitim seviyesi, seviyeye bağlı sınıf/dönem, bölüm, üniversite/okul, şirket, uzmanlık alanı, konuşulan diller (en fazla 10). Hepsi isteğe bağlı; Data API'ye kapalı `private.profile_details` tablosunda. Ülke ve biyografi mevcut `profiles`'ta kaldı.
- **Görünürlük:** bölüm başına Yalnızca ben (varsayılan) / Arkadaşlarım / Herkes — roller, eğitim (seviye + bölüm), okul, sınıf, iş (şirket + uzmanlık), diller. Sunucu süzer; görünmeyen alan yanıtta yoktur.
- **Profilim:** "Profil bilgileri" kartı Temel profil bilgileri ve Hakkımda bölümlerine ayrıldı (alanlar ve davranış aynı). Yeni "Eğitim, iş ve diller" kartı: Roller, Eğitim bilgileri, Mesleki bilgiler, Diller; ekleme, düzenleme, kaldırma ve paylaşım ayarı.
- **Profil penceresi:** paylaşılmasına izin verilen roller (ikonlu), eğitim · sınıf, üniversite, bölüm, şirket, uzmanlık, diller; boş alanlar gösterilmez (başkasının boş biyografisi artık "Henüz biyografi eklenmemiş" göstermez). Arkadaşlık, mesaj, engelleme, şikâyet butonları aynı.
- **Lobi oluşturma:** isteğe bağlı çalışma dili. Lobi ekranında ve kartlarda "Dil: …" (eski lobiler "Belirtilmemiş").
- **Global arama:** lobi adı, konu, paylaşılan üniversite ve şirket adları. Filtreler: çalışma dili, katılımcı ülkesi, üniversite, şirket, rol, eğitim seviyesi, sınıf/dönem, konu, boş kapasite; birlikte kullanılabilir; "Filtreleri temizle", "n lobi bulundu", boş durum. Üniversite, şirket ve konu aranabilir (datalist).
- **Lobi kartları:** ülke (bayrak), rol, eğitim seviyesi, sınıf, üniversite ve şirket dağılımları; kişi sayısına göre sıralı; ilk 3 + "Daha fazlasını göster"; bilgisi olmayan bölüm gösterilmez.

**Yeni / değiştirilen RPC'ler:** yeni `get_my_profile_details()`, `update_my_profile_details(jsonb)`, `create_room(text, text, text, integer, text, text)`, `search_public_rooms(text, jsonb)`; değişen `get_user_profile(uuid)` (+`details`), `private.room_json(uuid)` (+`language`). Yeni hata kodları: `profile_details_invalid`, `too_many_roles`, `roles_invalid`, `languages_invalid`, `education_invalid`, `visibility_invalid`, `profile_text_invalid`.

**Veritabanı yükü:** arama başına tek RPC; en yeni 200 açık lobi × en fazla 20 üye birleştirilir, `profile_details` birincil anahtarla okunur; mevcut `rooms_public_open_idx` ve `room_members_room_active_idx` indeksleri kullanılır; en fazla 50 lobi ve boyut başına 100 seçenek döner. Yenileme: sayfa açık ve sekme görünürken 60 sn'de bir + sekmeye dönüş + arama/filtre değişimi (300 ms). Yeni Realtime kanalı, heartbeat veya lobi başına sorgu yok. 200 açık lobiyi aşan ölçekte sayfalama/özet tablo gerekir.

**Değişen dosyalar:** `src/lib/profileOptions.js` (yeni), `src/lib/roomFilters.js` (yeni), `src/hooks/useRoomSearch.js` (yeni), `src/features/profile/ProfileDetailsForm.jsx` (yeni), `src/features/profile/ProfileDetailsView.jsx` (yeni), `src/features/rooms/RoomFilters.jsx` (yeni), `src/features/rooms/RoomDistributions.jsx` (yeni), `src/lib/profilesApi.js`, `src/lib/friendsApi.js`, `src/lib/roomsApi.js`, `src/lib/socialErrors.js`, `src/components/Icon.jsx` (rol/bilgi ikonları), `src/features/profile/ProfileForm.jsx`, `src/features/profile/ProfileDialog.jsx` + `.css`, `src/pages/ProfilePage.jsx` + `.css`, `src/features/rooms/CreateRoomForm.jsx`, `src/features/rooms/RoomList.jsx`, `src/features/rooms/RoomView.jsx`, `src/features/rooms/rooms.css`, `src/pages/RoomsPage.jsx` + `.css`.

**Salt okunur kontrol sorgusu (iki migration da uygulandıktan sonra; veri değiştirmez):**

```sql
select
  (select count(*) from information_schema.tables
     where table_schema = 'private' and table_name = 'profile_details') as tablo,                     -- 1
  (select relrowsecurity from pg_class where oid = 'private.profile_details'::regclass) as rls,        -- true
  has_table_privilege('authenticated', 'private.profile_details', 'select') as auth_okuma,            -- false
  has_table_privilege('anon', 'private.profile_details', 'select') as anon_okuma,                     -- false
  has_function_privilege('anon', 'public.update_my_profile_details(jsonb)', 'execute') as anon_yazma, -- false
  has_function_privilege('authenticated', 'public.get_my_profile_details()', 'execute') as auth_rpc,  -- true
  private.normalize_institution('Orta Doğu Teknik Üniversitesi')
    = private.normalize_institution('  orta  dogu teknik universitesi ') as normallestirme,           -- true
  (select count(*) from information_schema.columns
     where table_schema = 'public' and table_name = 'rooms' and column_name = 'language') as dil_kolonu, -- 1
  -- Migration'dan hemen sonra (yeni lobi oluşturmadan) 0: eski lobilere dil atanmadı.
  (select count(*) from public.rooms where language is not null) as dilli_lobi,                      -- 0
  (select count(*) from pg_proc as p join pg_namespace as n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'create_room') as create_room_surumleri,               -- 2
  has_function_privilege('anon', 'public.search_public_rooms(text, jsonb)', 'execute') as anon_arama,   -- false
  has_function_privilege('authenticated', 'public.search_public_rooms(text, jsonb)', 'execute') as auth_arama; -- true
```

Beklenen: `1, true, false, false, false, true, true, 1, 0, 2, false, true`.

### Manuel kontrol listesi — Gelişmiş profil ve global lobi (2–3 hesapla, SQL uygulandıktan sonra)

Hiçbiri henüz yapılmadı. A, B, C hesapları; A ile B arkadaş, C değil.

**Profil**
- [ ] A: Profilim → roller (3 tane), eğitim seviyesi Lisans, sınıf 2. sınıf, bölüm, üniversite, şirket, uzmanlık, 2 dil → Kaydet → "kaydedildi"
- [ ] 4. rol seçilemiyor (diğer etiketler soluk)
- [ ] F5 → tüm bilgiler ve paylaşım ayarları korunuyor
- [ ] Bir dili ve bir rolü kaldır, üniversiteyi boşalt → Kaydet → F5 → kaldırılmış
- [ ] Seviyeyi Lisans → Yüksek lisans yap: sınıf seçenekleri değişir, eski sınıf temizlenir; Mezun/Diğer'de sınıf alanı görünmez
- [ ] Seviye Lise: okul ve sınıf seçicilerinde "Herkes" yok; açıklama kutusu görünür
- [ ] Mevcut ad, kullanıcı adı, ülke, biyografi kaydı ve avatar/fotoğraf değiştirme bozulmadı

**Görünürlük (başka hesaptan profil penceresi)**
- [ ] Varsayılan (hepsi "Yalnızca ben"): B ve C, A'nın profilinde yeni bilgilerin hiçbirini görmez; boş bölüm/başlık yok
- [ ] A rolleri "Arkadaşlarım" yapar: B görür, C görmez
- [ ] A iş bilgisini "Herkes" yapar: B ve C şirket ve uzmanlığı görür
- [ ] Sınıf "Herkes" ama eğitim "Yalnızca ben": başkaları sınıfı da görmez
- [ ] Profil penceresi arkadaş listesi, lobi katılımcısı, lobi sohbeti, DM ve kullanıcı aramasından açılınca aynı bilgiler
- [ ] A, C'yi engeller: C, A'nın "Herkes" bilgilerini de görmez
- [ ] Doğrudan API (tarayıcı konsolunda oturum açıkken, yalnızca publishable anahtar): `supabase.from('profile_details').select()` ve `supabase.schema('private').from('profile_details').select()` hata/erişim yok; C olarak `supabase.rpc('get_user_profile', { p_user_id: '<A>' })` yanıtında `details` içinde gizli alan yok
- [ ] Geçersiz değer: `supabase.rpc('update_my_profile_details', { p_details: { roles: ['ceo','x'] } })` → hata; 4 rol → `too_many_roles`; lise + okul görünürlüğü `everyone` → kaydedilen değer `friends`

**Lobi oluşturma**
- [ ] Çalışma dili İngilizce ile herkese açık lobi → lobi ekranında ve listede "Dil: İngilizce"
- [ ] Dil seçmeden lobi → "Belirtilmemiş"; eski lobiler "Belirtilmemiş"
- [ ] Kapasite, açıklama, konu, davetli lobi ve davet kodu eskisi gibi

**Arama ve filtreler** (A, B, C farklı lobilerde/aynı lobide; ilgili bilgiler "Herkes")
- [ ] Arama: lobi adı, konu, paylaşılan üniversite adı ("odtu" ↔ "ODTÜ"), paylaşılan şirket adı
- [ ] Her filtre tek başına: dil, ülke, üniversite, şirket, rol, eğitim seviyesi, sınıf, konu, boş kapasite
- [ ] Birden fazla filtre birlikte (ör. İngilizce + Almanya + Öğretmen) — farklı kişilerde olsa da lobi eşleşir
- [ ] "n lobi bulundu" doğru; sonuç yoksa boş durum ve "Filtreleri temizle"; temizleyince tüm liste
- [ ] Davetli (özel) lobi hiçbir aramada, filtrede veya seçenekte görünmez

**Dağılımlar ve gizlilik**
- [ ] Lobi kartında ülke (bayrak), rol, eğitim seviyesi dağılımları; büyükten küçüğe; 3'ten fazlaysa "Daha fazlasını göster"
- [ ] 1–2 kişilik lobide üniversite, şirket ve sınıf dağılımı görünmez ve bu değerlerle filtreleyince/arayınca lobi çıkmaz, filtre seçeneklerinde de yoktur
- [ ] 3+ kişilik lobide bir üniversite/şirket/sınıf değerini tek kişi paylaşıyorsa gösterilmez (filtre, arama ve seçeneklerde de yok); 2. kişi aynı değeri paylaşınca görünür
- [ ] Bilgiyi "Arkadaşlarım"/"Yalnızca ben" yapınca (en geç ~60 sn veya "Listeyi yenile" sonrası) dağılımdan ve filtre sonuçlarından kalkar
- [ ] Lise/ortaokul kullanıcısının okul ve sınıfı hiçbir dağılımda/filtrede yok
- [ ] Katılma/ayrılma sonrası üye sayısı ve dağılımlar yenileniyor (sekmeye dönünce hemen)
- [ ] Mobil (320–480px): filtre paneli tek sütun, kartlar taşmıyor

**Gerileme**
- [ ] Profil fotoğrafı, lobi sohbeti, DM, arkadaşlık istekleri, çalışma/mola sayaçları ve ana sayfadaki öne çıkan lobi kartı çalışıyor

### Araştırma — oturum kapatılmadan ayrılınca çalışma süresi (2026-11-30)

**Durum:** kod incelemesi yapıldı; kesin neden veritabanı kayıtları görülmeden belirlenemedi. Tahmine dayalı kod değişikliği YAPILMADI (kod ve SQL değişmedi).

**Kod incelemesi bulguları:**

- `leave_room` → `expire_user_if_stale` → `remove_member(now(), 'completed')` → `finalize_session`: açık aralık ayrılma anında kapanır; `focus_seconds` yalnızca `focus`, `break_seconds` yalnızca `break` aralıklarından hesaplanır (mola çalışmaya eklenmez). "Oturumu bitir" (`end_session`) ile aynı `finalize_session` kullanılır; kayıt açısından iki yol aynıdır.
- Yeni lobideki "Bugünkü toplam çalışman" `get_room_state` → `today_focus_seconds`: kullanıcının bugün kapanmış TÜM `focus` aralıkları, lobi ayrımı olmadan. Önceki lobinin süresi yeni lobide de sayılmalıdır. İstemci (`RoomView` → `getMemberTiming`) buna yalnızca açık aralığı ekler.
- Kodda süreyi kaybettiren bir hata bulunamadı.

**Süre "kaydedilmemiş gibi" görünebileceği gerçek durumlar:**

1. **Bağlantı sinyali kesintisi:** sekme uzun süre arka planda kalırsa, bilgisayar uyku moduna geçerse veya mobil tarayıcı sekmeyi dondurursa 30 sn'lik sinyal 150 sn'den uzun gelmeyebilir. Bu durumda oturum (ayrılırken, sonraki bir işlemde veya `pg_cron` ile) SON SİNYAL ANINDA `interrupted` olarak kapanır ve sonrası çalışmaya eklenmez. Bu, onaylı 150 sn kuralının sonucudur; gerçek veri kaybı gibi yaşanabilir.
2. **Görünürlük:** "Bugünkü toplam" dakikaya aşağı yuvarlanır (1 dk altı "0 dk"). Lobi dışında gerçek süreyi gösteren ekran yoktur (ana sayfadaki haftalık gelişim ve seri demo verisidir).

**Teşhis (kullanıcı SQL Editor'da çalıştıracak; veri değiştirmez).** Sorunu yeniden üretin: çalışmaya başlayın, en az 2–3 dk çalışın, "Oturumu bitir"e basmadan "Lobiden ayrıl". Ardından kendi kullanıcı kimliğinizle (`select id, username from public.profiles where username = '<kullanıcı-adı>';`):

```sql
-- 1) Son oturumlar: durum, başlangıç/bitiş, toplanan süreler
select s.status, s.started_at, s.ended_at, s.focus_seconds, s.break_seconds, r.name as lobi
from public.study_sessions as s
join public.rooms as r on r.id = s.room_id
where s.user_id = '<KULLANICI_ID>'
order by s.started_at desc
limit 10;

-- 2) Son aralıklar: tür ve süre
select i.kind, i.started_at, i.ended_at,
       floor(extract(epoch from (i.ended_at - i.started_at)))::integer as saniye
from public.study_intervals as i
where i.user_id = '<KULLANICI_ID>'
order by i.started_at desc
limit 20;

-- 3) Son bağlantı sinyali
select last_seen_at from private.heartbeats where user_id = '<KULLANICI_ID>';
```

**Sonuçların yorumu ve en küçük düzeltme seçenekleri:**

| 1. sorgudaki son oturum | Anlamı | Önerilen en küçük düzeltme |
| --- | --- | --- |
| `completed`, `ended_at` ≈ ayrılma anı, `focus_seconds` beklenen | Kayıt doğru; sorun gösterimde | Bugünkü toplamı (1 saatin altında) dakika + saniye göstermek ve/veya lobi dışında bugünkü toplamı gösteren küçük bir alan (yalnızca arayüz) |
| `interrupted`, `ended_at` ayrılma anından belirgin şekilde önce | Sinyal kesintisi (arka plan/uyku) | Kullanıcı kararı gerekir: 150 sn eşiğini büyütmek veya sekme görünür olunca sinyali beklemeden göndermek; mevcut kural onaylı olduğu için kendiliğinden değiştirilmedi |
| `active` kalmış | Ayrılma oturumu kapatmamış (gerçek hata) | Ayrılma akışında hata; SQL ile düzeltme gerekir (yeni migration) |
| Oturum yok / `focus_seconds` 0 ama 2. sorguda `focus` aralıkları var | Toplama hatası | SQL düzeltmesi (yeni migration) |

**Kısa test listesi (teşhisten sonra):**

- [ ] Çalış 3 dk → "Lobiden ayrıl" (oturumu bitirmeden) → 1. sorguda `completed`, `focus_seconds` ≈ 180
- [ ] Çalış 2 dk → mola 1 dk → "Lobiden ayrıl" → `focus_seconds` ≈ 120, `break_seconds` ≈ 60 (mola çalışmaya eklenmemiş)
- [ ] Ardından yeni lobi oluştur → "Bugünkü toplam çalışman" önceki süreyi içeriyor
- [ ] Çalışırken sekmeyi 5 dk arka planda bırak → dön → "Lobiden ayrıl" → 1. ve 3. sorgu (sinyal kesintisi var mı)
- [ ] Çalışırken sekmeyi kapat → 3 dk sonra SQL'de oturum `interrupted`, `ended_at` ≈ sekme kapanma anı

### Sohbet fotoğrafları (lobi sohbeti ve DM)

**SQL migration** (`supabase/migrations/20261129120000_chat_images.sql`, kullanıcı tarafından uygulandı; kontrol sorgusu 14/14):

| Bölüm | İçerik |
| --- | --- |
| Mesaj tabloları | `room_messages` ve `dm_messages` + `has_image`. Metin kısıtı genişletildi: metin (1–500) **veya** metinsiz fotoğraf. Lobi daveti fotoğraf içeremez. Mevcut metin RPC'leri değişmedi |
| `chat_images` | Yalnızca Storage yolu ve metadata (veri yok): sahip, kapsam (`room` / `dm`), lobi veya DM çifti (`dm_user_low/high`), MIME (WebP/JPEG), genişlik/yükseklik (≤1600), boyut (≤512000 bayt), `attached_at`, bağlandığı mesaj (benzersiz), `expired_at`, `retained_for_report`. RLS açık, istemciye izin yok |
| Akış | `create_chat_image_upload` (yetki + hız sınırı, yolu sunucu üretir) → istemci Storage'a yükler → `send_room_image_message` / `send_dm_image` (kayıt kilitlenir; sahip, kapsam, sohbet, tek kullanım, 1 saat sınırı, Storage'da dosya + boyut + MIME doğrulanır; mesaj kaydedilip dosya bağlanır) |
| Storage | Özel `chat-images` bucket'ı: 500 KB (512000 bayt), yalnızca `image/webp` ve `image/jpeg`. Politikalar: görme (bağlanmış: lobi → aktif üye, DM → iki katılımcı, süresi dolmamış; bağlanmamış: yalnızca sahibi — Storage API silme için SELECT de ister), yükleme (yalnızca kendi bekleyen, iptal edilmemiş, 1 saatten yeni kaydının yoluna), silme (yalnızca kendi, iptal edilmiş ve bağlanmamış dosyan). UPDATE yok. Public URL yok. Avatar politikaları `bucket_id = 'avatars'` ile sınırlı; `chat-images`'a erişim vermez |
| Yeniden tanımlanan | `get_room_messages` (mesajlara `image`), `private.dm_message_json` (`image`), `get_dm_overview` (son mesajda `has_image`), `report_user` (fotoğraflı mesajda kanıta yol + metadata; dosya `retained_for_report`) — `create or replace`, önceki dosyalar değişmedi |
| İptal ve istemci temizliği | `cancel_chat_images`: kayıt satır kilidi altında iptal edildi olarak işaretlenir (bağlanmış kayıt iptal edilmez; kayıt silinmez). İptal edilen kayıt gönderilemez ve ona dosya yüklenemez. Ardından istemci yalnızca iptal edilen kayıtların dosyalarını Storage API ile siler. `get_my_stale_chat_uploads`: dosyası hâlâ duran, iptal edilmiş veya 15 dk+ bekleyen kendi yüklemelerin |
| Zamanlanmış işaretleme | `private.mark_expired_chat_images()` — `pg_cron` `studycircle-mark-chat-images`, her gün 03:47 UTC: 24 saatten eski bağlanmamış yüklemeler, mesajı silinmiş lobi fotoğrafları (mevcut 30 gün / kapanmış lobi + 24 saat temizliği), mesajı silinmiş DM fotoğrafları → `expired_at`; görme politikası erişimi hemen kapatır |

**Kilit sırası (mevcut sıralar korundu):** yükleme hakkı: yalnızca 7309 (kullanıcı başına sayım). Lobi fotoğrafı: 7301 → 7303 → `chat_images` satırı. DM fotoğrafı: 7307 → 7304 → `chat_images` satırı. Satır kilidini tutan işlem advisory lock beklemez.

**Spam ve kota:** fotoğraf mesajları mevcut sınırlara tabi (lobi ve DM: 10 sn'de 5 mesaj). Yükleme hakkı: 10 dk'da en fazla 10 (iptal edilenler dahil; kayıtlar silinmediği için iptalle aşılamaz); aynı anda en fazla 5 bekleyen (bağlanmamış, iptal edilmemiş) yükleme. Sayım 7309 kilidi altında. Başarısız gönderim aynı yüklemeyle tekrar denenir (yeniden yüklenmez); dosya artık kullanılamıyorsa (`image_not_available` / `image_not_uploaded` / `image_invalid`) yeniden yüklenir.

**İstemci:**

- `src/lib/imageResize.js` → `prepareChatImage`: JPG/JPEG/PNG/WebP, ≤5 MB, gerçekten resim olarak çözülebilmeli, 16–12000 px; kırpılmaz, uzun kenar ≤1600 px; WebP (yoksa JPEG), ≤500 KB (kalite, gerekirse boyut kademeli düşer); canvas'a yeniden çizildiği için EXIF/GPS atılır; saydam PNG beyaz zemine.
- `src/lib/signedUrlCache.js` (yeni ortak fabrika); `avatarUrls.js` buna geçti (aynı davranış: 1 saat / 5 dk pay); `chatImageUrls.js` 10 dk / 2 dk pay.
- `src/lib/chatImagesApi.js` (yükleme hakkı, yükleme, temizlik), `chatImageErrors.js` (Türkçe mesajlar), `chatApi.js` / `dmApi.js` (fotoğraflı gönderim, `image` alanı).
- `src/hooks/useImageAttachment.js` (seç → hazırla → yükle → kaldır/iptal; kapanırken gönderilmemiş yüklemeyi siler), `useChatImageUrl.js`.
- `src/features/chat-images/`: `ImageAttachControls` (Fotoğraf ekle/değiştir, önizleme, kaldır), `ChatImage` (balonda oranı önceden ayrılmış görsel; URL ekrana yaklaşınca istenir; tıklayınca büyük önizleme), `ImageViewerDialog` (native `<dialog>`, Escape).
- Entegrasyon: `RoomChat.jsx`, `useRoomChat.js`, `ConversationView.jsx`, `useDmConversation.js`, `ConversationList.jsx` (son mesaj "Fotoğraf"), `App.jsx` (çıkışta URL önbelleği temizliği).

**Fiziksel temizlik (YAPILMADI; 2026-11-30 yapılacaklar listesinde):** süresi dolmuş (`expired_at`) veya iptal edilmiş (`cancelled_at`) dosyaların Storage'dan otomatik kaldırılması, Storage API'yi yetkili çağıran bir sunucu işi (ör. zamanlanmış Supabase Edge Function) gerektirir; bu projede yok. O zamana kadar bu dosyalar Storage'da yer kaplar (bağlanmamışları yalnızca sahibi, süresi dolmuş bağlanmışları kimse göremez). Gelecekteki temizlik `retained_for_report = true` dosyaları **ve** `private.reports.evidence → message → image → path` içinde geçen yolları korumalıdır. Elle bakım listesi: `select storage_path from public.chat_images where (expired_at is not null or cancelled_at is not null) and not retained_for_report;`

**Cascade sınırlaması:** hesap (`profiles`) veya lobi (`rooms`) silinirse ilgili `chat_images` kayıtları cascade ile silinir; Storage'daki dosyalar sahipsiz kalır ve kayıt olmadan bulunamaz (yalnızca Storage listesinin kayıtlarla karşılaştırılmasıyla). Hesap silme akışı henüz yok; lobiler silinmez (kapanır).

**İnceleme düzeltmeleri (kullanıcının fotoğraf SQL incelemesi sonrası, 2026-11-29; migration henüz uygulanmamıştı):**

| # | Sorun | Düzeltme |
| --- | --- | --- |
| 1 | `discard_chat_images` kayıt sildiği için iptal ederek 10 dk'da 10 yükleme sınırı aşılabiliyordu | Kayıt silme fonksiyonu kaldırıldı; yerine `cancel_chat_images` (yalnızca `cancelled_at` işaretler). Kayıtlar istemci tarafından silinmez; sayım iptal edilenleri de kapsar. 7309 kilidi ve 5 bekleyen yükleme sınırı korundu (bekleyen sayımı iptal edilenleri hariç tutar) |
| 2 | Aynı fotoğraf farklı sekmelerden eşzamanlı gönderilip silinirse bozuk mesaj oluşabiliyordu | İptal önce sunucuda, gönderimle aynı `chat_images` satır kilidi altında. İptal edilmiş kayıt gönderilemez (`lock_pending_chat_image`) ve ona yüklenemez (`can_upload_chat_image`). Storage silme yalnızca sahibine ait, iptal edilmiş ve bağlanmamış dosyada (`can_delete_chat_image`). Bağlanmış kayıt iptal edilemez (yanıtı kaybolan başarılı gönderim korunur; `chat_images_cancel_or_attach` kısıtı). Storage silme için gereken SELECT yalnızca sahibine (kendi bağlanmamış dosyaları). Yükleme ile iptal yarışırsa kayıt silinmediği için sonradan oluşan dosya bulunabilir |
| 3 | Storage metadata kontrolü | Boyut ve MIME bilgisinin bulunması zorunlu; boyut sayısal ve 1–512000 bayt; MIME kayıttakiyle aynı. Gerçek içerik doğrulaması yok (belgelendi) |
| 4 | Uyumluluk | Eski lobi sohbeti migration'ında metinle ilgili tek kısıt `room_messages_body_length` ve `body not null`; ikisi de kaldırılıp `room_messages_body_or_image` eklendi — yalnızca fotoğraf mesajı reddedilmez. Avatar Storage politikalarının üçü de `bucket_id = 'avatars'` ile sınırlı (kontrol sorgusunda doğrulama eklendi) |
| 5 | Temizlik ve şikâyet | Fiziksel otomatik temizlik geliştirilmedi (yarın yapılacaklarda). Cascade ile kayıt kaybı ve sahipsiz dosya riski ile şikâyet kanıtlarının (`private.reports`) korunması gerekliliği belgelendi |

### Özel mesajlaşma (DM), engelleme ve şikâyet

**SQL migration** (`supabase/migrations/20261129100000_create_direct_messages.sql`, **henüz uygulanmadı**; arkadaşlık ve profil migration'larından sonra):

| Bölüm | İçerik |
| --- | --- |
| Tablolar | `dm_conversations` (çift başına tek satır: `user_low < user_high` + benzersiz indeks; `last_message_id/at`; kullanıcı başına son okunan numara `low_last_read_id` / `high_last_read_id`), `dm_messages` (`kind`: `text` 1–500 karakter veya sunucunun ürettiği `room_invite`), `user_blocks`, `private.reports` (kanıt kopyalı) |
| İndeksler | `dm_messages (conversation_id, id desc)` sayfalama ve okunmamış sayımı; `dm_messages (sender_id, id desc)` spam; `dm_conversations (user_high)`; `user_blocks (blocked_id)`; `reports (reporter_id, created_at desc)` |
| Güvenlik | Tüm tablolarda RLS açık, politika ve izin yok; erişim yalnızca security definer RPC'lerle (`search_path = ''`, `auth.uid()`). Konuşma (ben, karşı taraf) çiftinden bulunur; üçüncü kişi başkasının konuşmasına hiçbir parametreyle ulaşamaz. Şikâyetler Data API'ye kapalı `private` şemada |
| Mesaj gönderme | `send_dm`, `send_dm_room_invite`: gönderen kilidi (7307) → arkadaşlık çift kilidi (7304) → arkadaşlık ve engel kilit altında yeniden kontrol → spam (10 sn'de 5 mesaj, aynı metin 60 sn; lobi sohbetiyle aynı kurallar ve metin temizliği) → kayıt. Göndermek okuma konumunu ilerletmez |
| Lobi daveti | Lobi istemciden alınmaz: önce kullanıcı kilidi (7301) ve `expire_user_if_stale` (lobi RPC kalıbı), sonra gönderenin GÜNCEL aktif üyesi olduğu herkese açık ve açık lobi kilit altında bulunur. Davetli lobiler ve davet kodları paylaşılmaz. Kart, sunucunun ürettiği `room_invite` mesajlarında çizilir; düz metin hiçbir zaman kart olmaz. Kartta lobinin güncel durumu (açık mı, doluluk) gelir |
| Okuma | `get_dm_messages`: son 50, "şu numaradan sonrakiler" (≤50, fazlaysa en yeni 50 + `reset`), "şu numaradan öncekiler" (≤50, `has_more_before`). `mark_dm_read`: mesaj numarası bu konuşmaya ait olmalı (değilse `message_not_found`); konum yalnızca ileri gider; değişiklik yoksa yazma yok. Okuma konumu yalnızca bu fonksiyonla ilerler |
| Liste ve rozet | `get_dm_overview` (en yeni 100 konuşma, son mesaj özeti, okunmamış sayısı ≤99, tek sorgu); `get_dm_unread_summary` (toplam okunmamış + `activity_key`: konuşmaların son mesaj numaralarının toplamı ve konuşma sayısı; herhangi bir konuşmaya yeni mesaj gelince mutlaka değişir; kurtarma için) |
| Engelleme | `block_user` (çift kilidi altında; arkadaşlığı ve bekleyen istekleri siler), `unblock_user` (arkadaşlık geri gelmez), `get_blocked_users`. `send_friend_request` ve `get_user_profile` bu dosyada `create or replace` ile yeniden tanımlandı: istekte engel kontrolü (genel hata kodu, kimin engellediği açığa çıkmaz); profilde `blocked_by_me`, `can_message` |
| Şikâyet | `report_user`: profil veya kendine gelen DM mesajı (mesaj, şikâyet edenin konuşmasında ve şikâyet edilen tarafından gönderilmiş olmalı). Kanıt (profil ve mesaj kopyası) saklanır. 24 saatte en fazla 10 şikâyet; aynı kişi/mesaj için 24 saatte tekrar yok |
| Realtime | Kullanıcı başına tek özel kanal `user:<id>`; yalnızca sahibi dinleyebilir (yeni `realtime.messages` SELECT politikası), istemciler yazamaz. Trigger yeni mesajda iki katılımcıya `dm_message` {conversation_id, message_id} gönderir; `mark_dm_read` kendi kanalına `dm_read`. İçerik ve profil bilgisi yok. Mevcut `room:<id>` politikası ve "Allow public access" ayarı değişmedi |

**Eşzamanlılık:** mesaj gönderme, lobi daveti, engelleme, engeli kaldırma ve (mevcut) arkadaşlıktan çıkarma aynı çift kilidini (7304) alır; engellendikten veya arkadaşlık bittikten sonra mesaj kaydedilemez. Aynı kilit konuşmada mesaj numarası ile commit sırasının aynı olmasını sağlar (istemci "son numaradan sonrakiler" sorgusunda mesaj kaçırmaz). Kilit sırası: gönderen (7306 / 7307) → çift (7304); çift kilidini tutan işlem başka advisory lock beklemez.

**Arayüz** (DESIGN.md §15.5): sol menüde "Mesajlar" ve okunmamış rozeti; `src/pages/MessagesPage.jsx` (masaüstünde liste + konuşma, mobilde geçiş), `src/features/messages/*` (ConversationList, ConversationView, RoomInviteCard), `src/features/safety/*` (ReportDialog, BlockedUsersCard). Arkadaş listesinde ve profil penceresinde "Mesaj gönder"; profil penceresinde ve konuşma başlığında "Engelle / Engeli kaldır", "Şikâyet et"; gelen her mesajda "Şikâyet et". Profilim sayfasında "Engellediğin kişiler".

**İstemci verimliliği:**

- Uygulama kabuğunda tek `useDirectMessages`: tek kanal, okunmamış toplamı. Art arda gelen sinyaller 400 ms içinde tek özet sorgusunda birleşir.
- Kurtarma: sekme görünürken 2 dk'da bir tek `get_dm_unread_summary`; sekmeye dönünce (≥30 sn geçtiyse) ve kanal yeniden bağlanınca. Etkinlik anahtarı son kurtarma kontrolünden beri değiştiyse açık ekranlar ('resync') eksikleri çeker (konuşma: kendi son numarasından sonrakiler). Karar global en yeni numaraya bağlı değildir.
- Konuşma: açılışta son 50; yeni mesajlar yalnızca son numaradan sonrakiler; eski mesajlar 50'şer ("Daha eski mesajları yükle", kaydırma konumu korunur). Konuşma başına zamanlayıcı yok. Kendi mesajın son numarayı ilerletmez; aynı mesaj iki kez görünmez.
- Konuşma listesi yalnızca Mesajlar sayfası açıkken; kendi zamanlayıcısı yok (sinyal, kurtarma ve sekmeye dönüş).
- Okundu işareti yalnızca konuşma ekrandayken, sekme görünürken ve kullanıcı en alttayken (en yeni mesaj ekranda), karşı tarafın yeni mesajı varsa.
- Çıkışta kanallar ve zamanlayıcılar hook temizliğinde kapanır; profil ve imzalı URL önbellekleri temizlenir.

**İnceleme düzeltmeleri (kullanıcının DM SQL incelemesi sonrası, 2026-11-29; migration henüz uygulanmamıştı):**

| # | Sorun | Düzeltme |
| --- | --- | --- |
| 1 | `insert_dm` gönderenin okuma konumunu ilerletiyordu; henüz görülmemiş gelen mesajlar okunmuş sayılabilirdi | Kaldırıldı. Konum yalnızca `mark_dm_read` ile ilerler. Kendi mesajlar okunmamış sayımına zaten girmez. İstemci de yalnızca en yeni mesaj ekrandayken (en altta) işaretler |
| 2 | `mark_dm_read` numaranın konuşmaya ait olduğunu doğrulamıyordu | Numara bu konuşmanın bir mesajı değilse `message_not_found`; hiçbir şey yazılmaz |
| 3 | Kurtarma global `latest_message_id` değişimine bağlıydı; konuşmalar arası farklı commit sırasında kaçırılan mesaj fark edilmeyebilirdi | Özete `activity_key` eklendi (aynı tek sorgu). İstemci kurtarma kontrollerinde (açılış, 2 dk, sekmeye dönüş, yeniden bağlanma) anahtarı son kontrolle karşılaştırır; değiştiyse açık ekranlar eksikleri çeker. Ek zamanlayıcı yok |
| 4 | Lobi davetinde üyelik güncelliği | `send_dm_room_invite`: kullanıcı kilidi (7301) + `expire_user_if_stale`, üyelik kilit altında. Sıra 7301 → 7307 → 7304; döngü yok |
| 5 | Realtime politikaları | İncelendi: lobi politikası yalnızca `room:<uuid>` + aktif üyelik; DM politikası yalnızca `user:<auth.uid()>`; ikisi de yalnızca broadcast; INSERT/UPDATE/DELETE politikası yok (istemci yayın yapamaz); public kanallar "Allow public access" kapalı olduğu için reddedilir. Kontrol sorgusuna politika sayıları eklendi |

### Arkadaşlık ve profil özelleştirme

**SQL migration dosyaları** (`supabase/migrations/`, **henüz uygulanmadı**; sırayla):

| Sıra | Dosya | İçerik |
| --- | --- | --- |
| 1 | `20261128150000_extend_profiles.sql` | `profiles` + `avatar_key`, `avatar_path`, `country_code`, `bio` (isteğe bağlı, kısıtlı). `update_my_profile`, `set_my_avatar`, `set_my_avatar_photo` RPC'leri; doğrudan UPDATE izni kaldırıldı. Kullanıcı adı önek araması ve fotoğraf yolu indeksleri. Storage: özel `avatars` bucket'ı (1 MB, JPEG/PNG/WebP) ve 3 `storage.objects` politikası (görme / yükleme / silme) |
| 2 | `20261128150100_create_friendships.sql` | `friendships` (çift başına tek satır), `private.friend_request_limits`, `private.presence`; arama, profil, istek, kabul/ret, iptal, silme, toplu özet ve çevrim içi RPC'leri |

**Güvenlik ve eşzamanlılık:**

- Profil yalnızca kendi `auth.uid()` satırında, RPC ile güncellenir. Kullanıcı adı biçimi ve benzersizliği korunur; çakışma `username_taken`.
- Fotoğraf yolu veritabanı kısıtıyla kullanıcının kendi klasörüne bağlıdır; `set_my_avatar_photo` dosyanın Storage'da gerçekten var olduğunu kontrol eder.
- Storage: yükleme ve silme yalnızca kendi klasörüne; profilde kullanılan fotoğraf silinemez; klasörde en fazla 3 dosya (kilitli sayım, en iyi çaba); UPDATE (üzerine yazma) yok. Başkasının fotoğrafı yalnızca bir profilde kullanılıyorsa görülebilir. Storage nesneleri SQL ile silinmez.
- Ülke kodu resmî ISO 3166-1 alpha-2 listesiyle (249 kod) doğrulanır.
- `friendships` istemciye kapalı (RLS açık, politika/izin yok). İstek alıcısı dışında kimse kabul/ret yapamaz. Kendine istek, mükerrer bekleyen istek ve mükerrer arkadaşlık sunucuda engellenir. Çift kilidi (7304) eşzamanlı karşılıklı istekleri sıraya koyar; ikinci istek karşı tarafınkini kabul eder.
- Hız sınırı: 10 dk'da 10 istek; en fazla 50 bekleyen giden istek.
- Arkadaşlara yalnızca durum etiketi ve herkese açık lobi özeti gösterilir; davetli lobi bilgisi, son görülme zamanı, çalışma geçmişi ve e-posta hiçbir RPC'de dönmez.

**Arayüz** (DESIGN.md §15.4):

- `src/pages/ProfilePage.jsx` (ProfileForm, AvatarPicker), `src/features/profile/ProfileDialog.jsx`, `src/pages/FriendsPage.jsx`, `src/features/friends/*`.
- `UserAvatar`, `PresetAvatar` (10 SVG), `CountryFlag`.
- Lobi katılımcı kartı ve sohbet mesajında gerçek avatar ve profil açma. Ana sayfa arkadaş kartı gerçek veri. Üst bar araması kullanıcı adı aramasını Arkadaşlar sayfasına aktarıyor. Profil menüsünde "Profilimi düzenle".
- Demo arkadaş verileri (`demoData.js`) ve ilgili "Demo" etiketi kaldırıldı.

**Verimlilik:**

- İmzalı URL önbelleği: 1 saat, toplu `createSignedUrls`, render başına istek yok. Dosya adları benzersiz olduğu için `cacheControl` 1 yıl.
- Profil önbelleği: lobi/sohbet avatarları için gereken kimlikler tek `profiles` sorgusunda (5 dk); lobi ve sohbet RPC'leri değişmedi.
- Fotoğraf istemcide 512x512'ye küçültülüp WebP (yoksa JPEG) olarak ~200 KB altına sıkıştırılır.
- Arkadaş durumları tek toplu sorgu: Arkadaşlar sayfasında sekme görünürken 60 sn'de bir; ana sayfa kartında yalnızca açılışta. Sayfa kapalıyken sorgu yok.
- Lobi dışı çevrim içi sinyali: sekme görünürken 2 dk'da bir; lobideyken gönderilmez (lobi heartbeat'i yeterli); sunucu en fazla dakikada bir yazar.
- Arama: en az 2 karakter, 350 ms bekleme, en fazla 20 sonuç, indeksli önek araması.

**İnceleme düzeltmeleri (kullanıcının SQL incelemesi sonrası, 2026-11-28; migration'lar henüz uygulanmamıştı, yalnızca bu iki dosya ve frontend değişti):**

| # | Sorun | Düzeltme |
| --- | --- | --- |
| 1a | Klasör başına 3 dosya sınırı eşzamanlı yüklemelerde aşılabilir | Kota kontrolü `private.avatar_upload_allowed`: kullanıcı başına transaction kilidi (7305) + kilitten sonra yeni anlık görüntüyle sayım (VOLATILE). Storage API'nin nesne satırını tek transaction'da eklediği varsayımına dayanır (doğrulanmadı); kota bu yüzden "en iyi çaba" olarak belgelendi |
| 1b | Profilde kullanılan fotoğraf Storage'dan doğrudan silinip bozuk avatar oluşabilir | Silme politikası: yalnızca kendi klasörü VE hiçbir profilde kullanılmayan dosya |
| 1c | Fotoğraf değiştirme/silme yarışları | `set_my_avatar` ve `set_my_avatar_photo` profil satırını kilitler (`FOR UPDATE`): iki sekme sırayla işlenir, her biri gerçek önceki yolu alır. `update_my_profile` avatar kolonlarına dokunmaz. Kalan dar risk aşağıda |
| 1d | Profil güncellemesi sunucuda başarılı olup yanıt kaybolursa yeni fotoğraf silinebilir | İstemci hata alınca profili yeniden okur; yeni yol bağlıysa başarılı sayar. Ayrıca silme politikası bağlı dosyanın silinmesine izin vermez |
| 1e | İmzalı URL süresi | Süre isteğin gönderildiği andan hesaplanır; süresi dolmuş URL silinir ve kullanılmaz; 5 dk kala yeniden istenince arka planda yenilenir; yenileme başarısızsa geçerli eski URL korunur |
| 1f | Storage nesneleri SQL ile silinmemeli | SQL yalnızca okur; silme yalnızca Storage API ile istemciden |
| 1g | Hesap silinince kalan fotoğraflar | Gelecekteki bakım görevine eklendi (aşağıda) |
| 2a | Ülke kodu yalnızca biçim kontrolü (ZZ kabul ediliyordu) | `private.iso_country_codes()` (resmî 249 kod) hem tablo kısıtında hem RPC'de. İstemci listesinden kullanıcı atamalı `XK` çıkarıldı; iki liste aynı |
| 2b | Ad kurallarının uyumu | Kullanıcı adı kuralı önceki kısıtla aynı. Görünen ad RPC ve formda kayıt formuyla aynı 2–40 (önceki kısıt 1–40; daha sıkı, çakışmaz). Trigger'ın ürettiği kullanıcı adları (en fazla 29 karakter) kurala uyar |
| 2c | Doğrudan profil UPDATE izni | Tablo ve kolon düzeyinde açıkça geri alındı; INSERT/DELETE/TRUNCATE da geri alındı. Kontrol sorgusunda `has_table_privilege` / `has_column_privilege` = false |
| 2d | 20 sonuç sınırı | Yalnızca `search_users` RPC'si için geçerli; mevcut SELECT politikası tüm giriş yapmış kullanıcıların profilleri doğrudan okumasına izin veriyor (SQL ve dokümanlarda belgelendi) |
| 3 | 50 bekleyen istek sınırı farklı kişilere eşzamanlı isteklerle aşılabilir | `send_friend_request` önce gönderen kilidini (7306), sonra çift kilidini (7304) alır. Sayım ve hız sınırı gönderen kilidi altında. Diğer işlemler yalnızca çift kilidini alır; döngü yok. Çift kilidi, benzersiz çift indeksi ve karşılıklı istek kabulü korundu |
| 4a | Bağlantısı kopmuş arkadaşın eski üyeliği yüzünden "Katıl" | Lobi özeti yalnızca lobi heartbeat'i 150 sn içindeyse döner (ek sorgu yok) |
| 4b | Çoklu sekme ve çıkış | İncelendi: çıkış aynı tarayıcıdaki tüm sekmeleri kapatır (oturum ortak), `clear_presence` çağrılır; başka cihazdaki oturum doğru olarak çevrim içi kalır. Her görünür sekme kendi sinyalini gönderir, sunucu en fazla dakikada bir yazar |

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

### Testler — Arkadaşlık ve profil (2026-11-28)

**Kullanıcının manuel testleri (kullanıcı bildirimi, 2026-11-29):**

- İki migration Supabase'de uygulandı; kontrol sorgusu: `4`, `1`, `3`, `true`, `12`, `false`, `false`, `249` (beklenen).
- Profil ve fotoğraf testleri: 10/10 başarılı.
- Arkadaşlık testleri: 13/13 başarılı.
- Canlı durum ve lobi entegrasyonu genel olarak başarılı.
- Bulunan eksiklikler: (1) ana sayfa arkadaş kartındaki durumlar F5 olmadan güncellenmiyordu; (2) başka kullanıcının fotoğraf/avatar/profil değişikliği diğer ekranlarda F5 gerektiriyordu; (3) lobi katılımcıları ve sohbet mesajlarındaki fotoğraflarda aynı sorun. Düzeltildi (aşağıdaki "Otomatik yenileme" bölümü); otomatik güncelleme testleri 5/5 başarılı.
- Aşağıdaki listede hangi maddelerin denendiği tek tek bildirilmediği için yalnızca kesin olarak bildirilen gruplar (otomatik yenileme 5/5) işaretlendi. Eşzamanlılık, doğrudan API/Storage yetki denemeleri ve Storage temizliği maddeleri işaretsiz (yapılmadı sayılır).

### Otomatik yenileme (F5 gerektirmeden güncelleme, 2026-11-29)

**Sorunun kaynağı:** ana sayfa arkadaş kartı yalnızca açılışta yükleniyordu; profil önbelleği (5 dk) yalnızca bir bileşen ilk açıldığında sorgulanıyordu, ekranda açık duran avatarlar hiç yenilenmiyordu; sohbetteki gönderen adı mesaj alındığı andaki addı.

**Değişiklikler (SQL, şema ve Realtime değişmedi):**

| Alan | Önce | Şimdi |
| --- | --- | --- |
| Ana sayfa arkadaş kartı | Açılışta 1 sorgu | Ana sayfa açıkken ve sekme görünürken 60 sn'de bir tek `get_friends_overview` (Arkadaşlar sayfasıyla aynı mekanizma) |
| Sekmeye dönüş | Arkadaşlar sayfası her dönüşte sorguluyordu | Son yüklemeden ≥30 sn geçtiyse hemen yenilenir; hızlı sekme geçişlerinde sorgu yok |
| Profil önbelleği (lobi, sohbet avatarları ve adları) | 5 dk TTL, yalnızca ilk açılışta | 2 dk TTL. Ekranda gösterilen kimlikler sayılır (`retainProfile`); tek global zamanlayıcı yalnızca sekme görünürken ve en az bir avatar ekrandayken 60 sn'de bir bakar, süresi dolanları tek toplu `profiles` sorgusunda yeniler; sekmeye dönünce hemen bakar. Ekranda avatar kalmayınca zamanlayıcı ve dinleyici kaldırılır |
| Değişmeyen profil | Her yanıtta yeni nesne | İçerik aynıysa eski nesne korunur; avatarlar gereksiz yeniden çizilmez |
| Sohbet gönderen adı | Mesajla gelen ad | Profil önbelleğindeki güncel ad (yoksa mesajla gelen) |
| İmzalı URL önbelleği | Eski URL kayıtları birikiyordu | Süresi dolmuş kayıtlar bir sonraki toplu istekte atılır. Fotoğraf değişince yeni dosya yolu için yeni URL (toplu) alınır |

**Yansıma süreleri (yaklaşık):** başkasının fotoğraf/avatar/ad/kullanıcı adı değişikliği lobi ve sohbette en geç ~3 dk (2 dk TTL + 60 sn kontrol), arkadaş listesinde ve ana sayfa kartında en geç ~60 sn. Lobi katılımcı kartındaki ad zaten lobi durumuyla (≤30 sn) yenileniyordu. Kendi değişikliğin her yerde hemen görünür.

**Sorgu yüküne etkisi (istemci başına, yalnızca sekme görünürken):**

- Ana sayfa açıkken: +1 `get_friends_overview` / 60 sn (önceden yalnızca açılışta). Arkadaşlar sayfası açıkken değişiklik yok. İki sayfa aynı anda açık olamadığı için en fazla bir döngü.
- Lobi ekranı açıkken: en fazla 1 `profiles` sorgusu / 2 dk (lobideki ve sohbetteki bütün kişiler tek sorguda, en fazla 100 kimlik). Kayıtlar arkadaş listesiyle tazelenmişse sorgu atlanır.
- Sekme gizliyken: bu yenilemelerin hiçbiri çalışmaz. Kullanıcı başına ayrı sorgu, yeni Realtime kanalı veya yeni zamanlayıcı türü yok (profil önbelleği için tek global zamanlayıcı).
- Lobi heartbeat'i, sohbet ve çalışma sayaçları değişmedi.

Yapılanlar:

- `npm run lint`: hatasız.
- `npm run build`: başarılı. CSS 40,9 kB; JS 550 kB / gzip 155 kB. Vite 500 kB uyarısı sürüyor (hata değil).
- İnceleme düzeltmelerinden sonra: `npm run lint` hatasız, `npm run build` başarılı (JS 551 kB, aynı uyarı).
- Otomatik yenileme düzeltmesinden sonra (2026-11-29): `npm run lint` hatasız, `npm run build` başarılı (JS 551 kB, aynı uyarı).
- İstemci ülke listesi Node ile sayıldı: 249 benzersiz kod, `XK` yok (veritabanı listesiyle aynı metin).

**Yapılmadı (hiçbiri başarılı olarak işaretlenmemeli):**

- İki migration Supabase'de çalıştırılmadı; SQL sözdizimi, Storage bucket'ı ve politikaları doğrulanmadı.
- Profil, fotoğraf, arama, arkadaşlık, durum, lobiye katılma ve yetki testlerinin hiçbiri yapılmadı.
- Fotoğraf küçültme/sıkıştırma gerçek tarayıcıda denenmedi (WebP desteği, dosya boyutu).
- Otomatik ekran görüntüsü testi yapılmadı (kullanıcı kararı); görsel kontrol kullanıcıda.

### Manuel kontrol listesi — Arkadaşlık ve profil (2–3 hesapla, SQL uygulandıktan sonra)

Kurulum: SQL Editor'da önce `20261128150000_extend_profiles.sql`, sonra `20261128150100_create_friendships.sql`. Kontrol sorgusu (veri değiştirmez):

```sql
select
  (select count(*) from information_schema.columns
     where table_schema = 'public' and table_name = 'profiles'
       and column_name in ('avatar_key', 'avatar_path', 'country_code', 'bio')) as profil_alanlari,
  (select count(*) from storage.buckets where id = 'avatars' and public = false) as avatar_bucket,
  (select count(*) from pg_policies where schemaname = 'storage' and tablename = 'objects'
     and policyname ilike '%avatar%') as storage_politikalari,
  (select relrowsecurity from pg_class where oid = 'public.friendships'::regclass) as arkadaslik_rls,
  (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname in (
     'update_my_profile', 'set_my_avatar', 'set_my_avatar_photo', 'search_users', 'get_user_profile',
     'send_friend_request', 'respond_friend_request', 'cancel_friend_request', 'remove_friend',
     'get_friends_overview', 'ping_presence', 'clear_presence')) as rpc,
  has_table_privilege('authenticated', 'public.profiles', 'UPDATE') as tablo_update_izni,
  has_column_privilege('authenticated', 'public.profiles', 'username', 'UPDATE') as kolon_update_izni,
  cardinality(private.iso_country_codes()) as ulke_kodu_sayisi;
```

Beklenen: `4`, `1`, `3`, `true`, `12`, `false`, `false`, `249`.

Hazırlık: Hesap A, B ve (yetki testleri için) C; farklı tarayıcılar veya gizli pencere.

Profil düzenleme:

- [ ] A: profil menüsü → "Profilimi düzenle" → görünen adı, biyografiyi ve ülkeyi değiştir → "Profilin kaydedildi." → F5 sonrası korunuyor
- [ ] A: kullanıcı adını değiştir → profil menüsünde yeni `@kullanıcıadı`
- [ ] A: B'nin kullanıcı adını yazıp kaydet → kullanıcı adı alanının altında "Bu kullanıcı adı başka biri tarafından kullanılıyor."
- [ ] Büyük harf yazınca küçük harfe dönüyor; `ş`, boşluk veya 2 karakterlik ad → biçim hatası
- [ ] Biyografi 150 karakterden fazla yazılamıyor; sayaç doğru
- [ ] Ülke "Gösterme" → profil penceresinde ülke görünmüyor; ülke seçince ad ve bayrak (Windows'ta kod rozeti) görünüyor
- [ ] Konsoldan `update_my_profile` ile ülke `ZZ` veya `XK` → `country_invalid`; görünen ad 1 karakter → `display_name_invalid`
- [ ] Değiştirilen ad ve avatar lobi katılımcı kartında ve sohbette görünüyor (başka hesapta en geç ~5 dk veya F5)

Avatar ve fotoğraf:

- [ ] Hazır avatar seç → profil menüsünde ve önizlemede hemen görünüyor; F5 sonrası korunuyor
- [ ] "Baş harfler" seç → baş harfli daireye dönüyor
- [ ] JPEG/PNG/WebP fotoğraf yükle → görünüyor; Storage → avatars → `<A'nın id'si>/` altında tek dosya, boyutu ~200 KB altı
- [ ] Fotoğrafı değiştir → yeni fotoğraf görünüyor; klasörde yine tek dosya (eski silinmiş)
- [ ] "Fotoğrafı kaldır" → klasör boş; avatar baş harflere/hazır avatara dönüyor
- [ ] Fotoğraf varken hazır avatar seç → fotoğraf dosyası siliniyor
- [ ] 5 MB'tan büyük dosya, SVG, PDF veya uzantısı `.jpg` yapılmış metin dosyası → Türkçe hata, yükleme yok
- [ ] Yükleme sırasında interneti kes → hata + "Tekrar dene"; tekrar deneyince yükleniyor, klasörde birikme yok
- [ ] B, A'nın fotoğrafını lobi/profil penceresinde görebiliyor
- [ ] A, profilinde kullanılan fotoğrafı konsoldan Storage API ile silmeye çalışıyor (`storage.from('avatars').remove([yol])`) → dosya silinmiyor, avatar bozulmuyor
- [ ] A aynı anda iki sekmeden fotoğraf yüklüyor → sonunda tek fotoğraf bağlı; klasörde en fazla 1–2 dosya, bir sonraki yüklemede yine 1
- [ ] Sayfa 1 saatten uzun açık kaldıktan sonra profil penceresini aç → fotoğraflar yükleniyor (imzalı URL yenilendi)

Arama ve arkadaşlık:

- [ ] Arkadaşlar → "Kullanıcı ara": 1 karakterde "en az 2 karakter"; B'nin kullanıcı adının başı → B listeleniyor (kendin listelenmiyorsun)
- [ ] A → B'ye "Arkadaş ekle" → A'da "İstek gönderildi"; B'de "Gelen istekler"de A
- [ ] A isteği iptal ediyor → B'nin listesinden kalkıyor (B sayfayı yenileyince veya ≤60 sn)
- [ ] A tekrar gönderiyor, B "Reddet" → iki tarafta da istek yok
- [ ] A tekrar gönderiyor, B "Kabul et" → iki hesabın arkadaş listesinde de görünüyor
- [ ] A ve B neredeyse aynı anda birbirine istek gönderiyor → tek arkadaşlık oluşuyor (mükerrer yok)
- [ ] Aynı kişiye ikinci istek → "Bu kişiye zaten bir istek gönderdin."
- [ ] Kısa sürede 11 farklı kişiye istek (veya gönder/iptal döngüsü) → hız sınırı mesajı
- [ ] Konsoldan aynı anda (`Promise.all`) birçok farklı kişiye istek → hız sınırı ve 50 bekleyen istek sınırı aşılmıyor
- [ ] Profil penceresinden "Arkadaşlıktan çıkar" (onaylı) → iki tarafın listesinden kalkıyor

Durumlar ve lobi:

- [ ] B lobide çalışıyor → A'nın listesinde "Çalışıyor"; molada → "Molada" (≤60 sn)
- [ ] B lobide değil ama uygulama açık → "Çevrim içi"
- [ ] B tarayıcıyı kapatıyor → ~5 dk içinde "Çevrim dışı"; B "Çıkış yap" → ≤60 sn içinde "Çevrim dışı"
- [ ] B herkese açık bir lobide → A'nın listesinde lobi adı, doluluk ve "Katıl"; A katılınca lobi ekranı açılıyor
- [ ] A başka bir lobideyken "Katıl" devre dışı ve açıklama görünüyor; lobi doluysa "Dolu"
- [ ] B davetli bir lobide → A'nın listesinde ve profil penceresinde lobi bilgisi YOK (yalnızca durum)
- [ ] B herkese açık lobideyken tarayıcıyı kapatıyor → ≤150 sn + 60 sn içinde A'nın listesinde "Katıl" kayboluyor (üyelik 10 dk dolmadan)
- [ ] B iki sekmede açık, birinde "Çıkış yap" → diğer sekme de giriş ekranına dönüyor; A'da ≤60 sn içinde "Çevrim dışı"
- [ ] Arkadaş olmayan C'nin profil penceresinde durum ve lobi bilgisi görünmüyor
- [ ] Lobide katılımcı adına ve sohbette gönderen adına tıklayınca profil penceresi açılıyor; Escape ve × kapatıyor

Yetki (geliştirici araçlarıyla ayrıca hazırlanmalı):

- [ ] C, `profiles` tablosuna doğrudan `update` yapamıyor (izin hatası); `update_my_profile` yalnızca C'nin kendi profilini değiştiriyor
- [ ] C, `set_my_avatar_photo` ile A'nın klasöründeki bir yolu ayarlayamıyor (`avatar_invalid`)
- [ ] C, A'nın klasörüne dosya yükleyemiyor ve A'nın dosyasını silemiyor (Storage politikası)
- [ ] C, `friendships` tablosunu doğrudan okuyamıyor/yazamıyor
- [ ] C, A'ya B adına istek gönderemiyor veya A→B isteğini kabul edemiyor (`request_not_found`)

Mevcut özellikler:

- [ ] Hedef ekleme/tamamlama/silme, lobi oluşturma/katılma, çalışma/mola sayacı ve sohbet eskisi gibi çalışıyor

Otomatik yenileme (F5 yapmadan; kullanıcı bildirimi: 5/5 başarılı, 2026-11-29):

- [x] A ana sayfadayken B çalışmaya başlıyor / molaya geçiyor / çıkış yapıyor → A'nın arkadaş kartında ≤60 sn içinde değişiyor
- [x] A sekmeyi arka plana alıp 1 dk sonra dönüyor → kart hemen yenileniyor; Network'te sekme gizliyken `get_friends_overview` yok
- [x] A ve B aynı lobide; B fotoğrafını/avatarını değiştiriyor → A'nın katılımcı kartında ve sohbetteki mesajlarında ≤3 dk içinde görünüyor
- [x] B görünen adını değiştiriyor → A'nın lobisinde ≤30 sn, sohbetteki eski mesajlarında ≤3 dk, arkadaş listesinde ≤60 sn içinde yeni ad
- [x] Lobi ekranından ana sayfaya geçince Network'te periyodik `profiles` sorgusu durmuş (ana sayfada lobi/sohbet avatarı yok)
- [ ] 1440px, 1024px ve 390px'te Profilim, Arkadaşlar ve profil penceresi taşmadan kullanılıyor

### Testler — Özel mesajlaşma (2026-11-29)

Yapılanlar:

- `npm run lint`: hatasız.
- `npm run build`: başarılı. CSS 46,9 kB; JS 577 kB / gzip 162 kB. Vite 500 kB uyarısı sürüyor (hata değil).
- İnceleme düzeltmelerinden sonra: `npm run lint` hatasız, `npm run build` başarılı (JS 578 kB, aynı uyarı).
- Konuşma düzeni düzeltmesinden sonra: `npm run lint` hatasız, `npm run build` başarılı (CSS 47,8 kB, JS 578 kB, aynı uyarı).

**Kullanıcının testleri (kullanıcı bildirimi, 2026-11-29):**

- `20261129100000_create_direct_messages.sql` Supabase'de başarıyla uygulandı.
- Kontrol sorgusundaki 9 değer beklenen sonuçlarla eşleşti (`3`, `1`, `true`, `10`, `1`, `1`, `2`, `0`, `false`).
- DM birinci aşama manuel testleri: 10/10 başarılı.
- Bulunan sorun: mesaj sayısı arttıkça konuşma paneli ve sayfa dikey uzuyordu (Bugünkü Odak kartındaki soruna benzer). Düzeltildi (aşağıda); masaüstü kaydırma testleri başarılı (2026-11-29). Mobil görünüm doğrulanmadı.
- Engelleme ve şikâyet testleri: 12/12 başarılı. Lobi daveti testleri: 6/6 başarılı.
- Aşağıdaki listede hangi maddelerin bu testlere karşılık geldiği tek tek bildirilmediği için maddeler işaretsiz bırakıldı. Doğrudan API/Realtime yetki denemeleri, eşzamanlılık, bağlantı kesintisi ve mobil senaryolar doğrulanmadı (yapılmamış sayılır).

**Konuşma düzeni düzeltmesi (2026-11-29, yalnızca frontend; SQL/Realtime değişmedi):**

| Alan | Önce | Şimdi |
| --- | --- | --- |
| Kök neden | `.dm-messages` `flex: 1` ile yükseklik zinciri içeriğe göre büyüyen kartların içindeydi; `flex-basis: 0` içerikle uzuyor, sabit 420px geçersiz kalıyordu | `.messages-layout` kullanılabilir ekran yüksekliğine sabit (`clamp(420px, 100dvh − 240px, 960px)`; mobilde `clamp(360px, 100dvh − 220px, 900px)`; dvh yoksa vh) |
| Yükseklik zinciri | Belirsiz | Grid satırı `minmax(0, 1fr)`; kartlar, `.dm-conversation` ve listeler `min-height: 0`; kartlar `overflow: hidden` |
| Kayan alanlar | Yok (sayfa uzuyordu) | Yalnızca mesaj listesi (`.dm-messages`) ve konuşma listesi (`.messages-sidebar-body`) `overflow-y: auto`; ince Sage & Wood kaydırma çubuğu |
| Sabit alanlar | — | Konuşma başlığı üstte, yazma alanı / salt okunur bilgisi altta (`flex-shrink: 0`); "Konuşmalar" başlığı ve "Arkadaşlarına git" bağlantısı sabit |
| Eski mesaj yükleme | Önceden kaydedilen yükseklik boş yanıtta temizlenmiyordu | Listenin ilk mesajı daha eski bir mesajla değiştiyse (başa ekleme) eklenen yükseklik kadar kaydırılır; boş yanıtta hiçbir şey değişmez |
| Mobil | — | Konuşma açıkken sayfa alt başlığı gizlenir (daha fazla alan); klavye açılınca sayfa odaklanan yazma alanını görünür tutar, yatay taşma yok |

Değişmeyenler: ilk açılışta en yeni mesajlar görünür; kullanıcı alttaysa yeni mesajda otomatik en alta inilir; yukarıda okurken konum korunur. Okundu işareti yine yalnızca en alttayken ve sekme görünürken (artık liste gerçekten kaydığı için bu koşul anlamlı).

**Yapılmadı (başarılı olarak işaretlenmemeli):** düzen düzeltmesinin kullanıcı testi; eşzamanlılık, doğrudan API/Realtime yetki ve bağlantı kesintisi testleri. Otomatik ekran görüntüsü testi yapılmadı (kullanıcı kararı).

### Manuel kontrol listesi — Özel mesajlaşma (2–3 hesapla, SQL uygulandıktan sonra)

Kurulum: SQL Editor'da `20261129100000_create_direct_messages.sql` dosyasının tamamını çalıştırın. Kontrol sorgusu (veri değiştirmez):

```sql
select
  (select count(*) from pg_tables where schemaname = 'public'
     and tablename in ('dm_conversations', 'dm_messages', 'user_blocks')) as dm_tablolari,
  (select count(*) from pg_tables where schemaname = 'private' and tablename = 'reports') as sikayet_tablosu,
  (select bool_and(relrowsecurity) from pg_class where oid in (
     'public.dm_conversations'::regclass, 'public.dm_messages'::regclass,
     'public.user_blocks'::regclass, 'private.reports'::regclass)) as rls_acik,
  (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname in (
     'send_dm', 'send_dm_room_invite', 'get_dm_messages', 'mark_dm_read', 'get_dm_overview',
     'get_dm_unread_summary', 'block_user', 'unblock_user', 'get_blocked_users', 'report_user')) as rpc,
  (select count(*) from pg_trigger where tgname = 'dm_messages_notify') as trigger,
  (select count(*) from pg_policies where schemaname = 'realtime'
     and policyname = 'Kullanıcı kendi bildirim kanalını dinleyebilir') as kanal_politikasi,
  (select count(*) from pg_policies where schemaname = 'realtime' and tablename = 'messages'
     and cmd = 'SELECT') as realtime_okuma_politikalari,
  (select count(*) from pg_policies where schemaname = 'realtime' and tablename = 'messages'
     and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL')) as realtime_yazma_politikalari,
  has_table_privilege('authenticated', 'public.dm_messages', 'SELECT') as mesaj_tablosu_okuma_izni;
```

Beklenen: `3`, `1`, `true`, `10`, `1`, `1`, `2`, `0`, `false`.

Realtime politikalarının içeriğini görmek için (veri değiştirmez):

```sql
select policyname, cmd, qual from pg_policies where schemaname = 'realtime' and tablename = 'messages';
```

Beklenen: iki SELECT satırı; biri `can_access_room_topic`, diğeri `can_access_user_topic` kullanıyor, ikisinde de `extension = 'broadcast'`.

Hazırlık: A ve B arkadaş; C ikisiyle de arkadaş değil. Farklı tarayıcılar veya gizli pencere.

Mesajlaşma:

- [ ] A: Arkadaşlar → B satırında "Mesaj gönder" → Mesajlar sayfasında B ile konuşma açılıyor
- [ ] A mesaj yazıp Enter → A'da sağda; B'de F5 olmadan solda görünüyor; Shift+Enter yeni satır
- [ ] Karşılıklı mesajlaşma; saatler ve "Bugün" tarih ayırıcısı doğru
- [ ] F5 sonrası geçmiş korunuyor; 60'tan fazla mesajda ilk açılışta son 50, "Daha eski mesajları yükle" ile öncekiler, kaydırma konumu korunuyor
- [ ] Yukarıda eski mesaj okurken yeni mesaj gelince zorla en alta kaydırılmıyor
- [ ] 100+ mesajlı konuşmada sayfa uzamıyor; yalnızca mesaj listesi kayıyor; başlık üstte, yazma alanı altta sabit (düzen düzeltmesi sonrası)
- [ ] Çok konuşma varken sol liste kendi içinde kayıyor
- [ ] 390px mobilde ve klavye açıkken yazma alanı görünür, yatay taşma yok
- [ ] Boş mesaj gönderilmiyor; 500 karakter sınırı; `<b>x</b>` düz metin görünüyor
- [ ] 10 sn'de 6. mesaj → hız sınırı mesajı; aynı metni hemen tekrar → "Aynı mesajı az önce gönderdin."
- [ ] A ve B aynı anda birkaç mesaj gönderiyor → iki ekranda da aynı sırayla, eksiksiz ve tekrar yok

Okunmamış:

- [ ] B başka sayfadayken A mesaj gönderiyor → B'nin sol menüsünde "Mesajlar" rozeti (≤ birkaç sn); konuşma listesinde sayı
- [ ] B konuşmayı açınca rozet ve sayı sıfırlanıyor; B'nin ikinci sekmesinde de sıfırlanıyor
- [ ] B'nin sekmesi arka plandayken gelen mesaj, sekme görünür olup konuşma ekrandayken okunmuş sayılıyor
- [ ] A'nın ekranında "görüldü/okundu" bilgisi yok
- [ ] B'de okunmamış mesaj varken B konuşmayı açmadan başka bir sekmeden/cihazdan A'ya mesaj gönderiyor → B'nin okunmamış sayısı sıfırlanmıyor (göndermek okundu saymaz)
- [ ] B konuşmada yukarıda eski mesajları okurken A yeni mesaj gönderiyor → B en alta inene kadar okunmamış sayısı düşmüyor
- [ ] Konsoldan `mark_dm_read` başka bir konuşmanın mesaj numarasıyla → `message_not_found`, sayı değişmiyor

Erişim ve kurallar:

- [ ] C, A'nın profil penceresinde "Mesaj gönder" görmüyor; konsoldan `send_dm` (A'ya) → `cannot_message`
- [ ] C, konsoldan `get_dm_messages` ile A–B konuşmasını okuyamıyor (yalnızca kendi A–C konuşması, boş)
- [ ] C, `dm_messages` / `dm_conversations` tablolarını doğrudan okuyamıyor (izin hatası)
- [ ] A, B'yi arkadaşlıktan çıkarıyor → B'de yazma alanı yerine "salt okunur" bilgisi; geçmiş görünüyor; konsoldan `send_dm` → `cannot_message`
- [ ] Arkadaşlıktan çıkarma ve mesaj gönderme neredeyse aynı anda → mesaj ya önce kaydedilir ya da reddedilir; çıkarıldıktan sonra kaydedilmiş mesaj yok

Engelleme:

- [ ] A, B'yi profil penceresinden veya konuşma başlığından "Engelle" (onaylı) → arkadaşlık iki tarafta da kalkıyor; bekleyen istek varsa siliniyor
- [ ] B, A'ya arkadaşlık isteği gönderemiyor ("gönderilemiyor"); mesaj gönderemiyor
- [ ] A'nın Profilim → "Engellediğin kişiler" listesinde B; "Engeli kaldır" → arkadaşlık geri gelmiyor; yeniden istek gönderilebiliyor
- [ ] Engelden önceki konuşma iki tarafa da salt okunur görünüyor

Şikâyet:

- [ ] A, B'nin profilini neden seçip şikâyet ediyor → "Şikâyetin kaydedildi"; aynı şikâyeti hemen tekrar → "zaten şikâyet ettin"
- [ ] A, B'den gelen bir mesajda "Şikâyet et" → kaydediliyor; A kendi mesajında bu butonu görmüyor
- [ ] Konsoldan C, A–B konuşmasındaki bir mesajı şikâyet etmeye çalışıyor → `report_message_invalid`
- [ ] SQL Editor: `select reason, details, evidence from private.reports order by created_at desc limit 5;` → kanıt (profil + mesaj kopyası) kayıtlı. İstemciden `reports` okunamıyor
- [ ] 24 saatte 11. şikâyet → hız sınırı mesajı

Lobi daveti:

- [ ] A herkese açık lobideyken konuşmada "Lobime davet et" → B'de davet kartı (lobi adı, doluluk, "Katıl"); B katılınca lobi ekranı açılıyor
- [ ] A davetli (özel) lobideyken "Lobime davet et" butonu görünmüyor; konsoldan `send_dm_room_invite` → `no_public_room`
- [ ] Lobi dolunca kartta "Dolu"; lobi kapanınca "Bu lobi kapanmış" (konuşmayı yeniden açınca)
- [ ] B başka lobideyken "Katıl" devre dışı ve açıklama görünüyor
- [ ] Düz metin olarak lobi adı/bağlantısı yazmak davet kartı oluşturmuyor
- [ ] A bir sekmede "Lobiden ayrıl", hemen ardından diğer sekmede davet gönderiyor → `no_public_room`
- [ ] Konsoldan başka bir kullanıcının kanalına (`user:<B'nin id'si>`, private) abone olma denemesi → abonelik reddediliyor; kendi kanalına yayın (`send`) denemesi → reddediliyor

Bağlantı ve kaynak:

- [ ] B'nin internetini ~30 sn kes, A mesaj göndersin, bağlantıyı aç → mesaj ve rozet en geç ~2 dk içinde (genellikle yeniden bağlanınca hemen) geliyor
- [ ] B açık konuşmadayken bağlantı kesik; bu sırada A ve C (B'nin iki arkadaşı) farklı konuşmalara mesaj gönderiyor → bağlantı gelince iki konuşmanın mesajları da eksiksiz geliyor
- [ ] Network: sekme gizliyken `get_dm_unread_summary` yok; konuşma açıkken ayrı periyodik mesaj sorgusu yok
- [ ] Çıkış yap → başka hesapla giriş → önceki hesabın konuşmaları/rozeti görünmüyor

Mevcut özellikler:

- [ ] Lobi sohbeti, çalışma/mola sayaçları, hedefler, arkadaşlık ve profil eskisi gibi çalışıyor

### Testler — Sohbet fotoğrafları (2026-11-29)

Yapılanlar:

- `npm run lint`: hatasız.
- `npm run build`: başarılı. CSS 49,4 kB; JS 589 kB / gzip 165 kB. Vite 500 kB uyarısı sürüyor (hata değil).

**Kullanıcının testleri (kullanıcı bildirimi, 2026-11-29):**

- Migration Supabase'de uygulandı (ChatGPT ile incelendikten sonra). Kontrol sorgusu 14/14: `1`, `true`, `1`, `3`, `0`, `5`, `true`, `1`, `0`, `0`, `0`, `2`, `1`, `false`.
- Lobi sohbeti 7/7: seçme ve önizleme, yalnızca fotoğraf, fotoğraf + metin, F5 olmadan görünme, büyük önizleme, F5 sonrası kalıcılık, normal metin mesajları.
- DM 8/8: yalnızca fotoğraf, fotoğraf + metin, anlık iletim, F5 sonrası kalıcılık, büyük önizleme, listede "Fotoğraf", okunmamış sayısı, fotoğraflarla sayfanın uzamaması.
- Genel 5/5: göndermeden kaldırma, 5 MB üstü reddi, desteklenmeyen tür reddi, profil fotoğrafları, çalışma/mola sayaçları.

**Doğrulanmadı (başarılı sayılmamalı):** ileri API güvenliği (yetki denemeleri), eşzamanlılık (iptal/gönderim yarışı), yükleme hız sınırını atlatma, gerçek Storage temizliği (kaldırılan dosyanın Storage'dan silinmesi, işaretleme işi), EXIF/GPS temizliğinin indirilen dosyada doğrulanması, fotoğraf şikâyet kanıtları, mobil görünüm. Otomatik ekran görüntüsü testi yapılmadı (kullanıcı kararı).

### Manuel kontrol listesi — Sohbet fotoğrafları (2–3 hesapla, SQL uygulandıktan sonra)

Kurulum: SQL Editor'da `20261129120000_chat_images.sql` dosyasının tamamını çalıştırın. Kontrol sorgusu (veri değiştirmez):

```sql
select
  (select count(*) from pg_tables where schemaname = 'public' and tablename = 'chat_images') as tablo,
  (select relrowsecurity from pg_class where oid = 'public.chat_images'::regclass) as rls_acik,
  (select count(*) from storage.buckets
     where id = 'chat-images' and public = false and file_size_limit = 512000) as bucket,
  (select count(*) from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname in (
     'Sohbet fotoğraflarını yetkili üyeler görebilir',
     'Kullanıcı yalnızca kendi bekleyen yüklemesine dosya yükleyebilir',
     'Kullanıcı bağlanmamış kendi sohbet fotoğrafını silebilir')) as storage_politikalari,
  (select count(*) from pg_policies where schemaname = 'storage' and tablename = 'objects'
     and cmd in ('UPDATE', 'ALL')
     and (coalesce(qual, '') ilike '%chat-images%' or coalesce(with_check, '') ilike '%chat-images%')) as update_politikasi,
  (select count(*) from pg_proc where pronamespace = 'public'::regnamespace and proname in (
     'create_chat_image_upload', 'get_my_stale_chat_uploads', 'cancel_chat_images',
     'send_room_image_message', 'send_dm_image')) as rpc,
  to_regprocedure('public.discard_chat_images(uuid[])') is null as kayit_silme_fonksiyonu_yok,
  (select count(*) from information_schema.columns where table_schema = 'public'
     and table_name = 'chat_images' and column_name = 'cancelled_at') as iptal_kolonu,
  (select count(*) from pg_constraint
     where conrelid = 'public.room_messages'::regclass and conname = 'room_messages_body_length') as eski_metin_kisiti,
  (select count(*) from pg_policies where schemaname = 'storage' and tablename = 'objects'
     and coalesce(qual, '') || coalesce(with_check, '') not ilike '%bucket_id%') as bucket_kosulsuz_politika,
  (select count(*) from pg_policies where schemaname = 'storage' and tablename = 'objects'
     and policyname ilike '%avatar%'
     and coalesce(qual, '') || coalesce(with_check, '') ilike '%chat-images%') as avatar_politikasinda_chat_images,
  (select count(*) from information_schema.columns where table_schema = 'public'
     and table_name in ('room_messages', 'dm_messages') and column_name = 'has_image') as has_image_kolonlari,
  (select count(*) from cron.job where jobname = 'studycircle-mark-chat-images') as cron_gorevi,
  has_table_privilege('authenticated', 'public.chat_images', 'SELECT') as tablo_okuma_izni;
```

Beklenen: `1`, `true`, `1`, `3`, `0`, `5`, `true`, `1`, `0`, `0`, `0`, `2`, `1`, `false`.

İptal ve yarış (inceleme düzeltmeleri sonrası, test edilmedi):

- [ ] Fotoğraf yükle, gönderme, "Fotoğrafı kaldır" → `chat_images` satırı kalıyor ve `cancelled_at` dolu; Storage'da dosya yok
- [ ] Konsoldan iptal edilmiş kaydın kimliğiyle gönderim → `image_not_available`; aynı yola tekrar yükleme → reddediliyor
- [ ] 10 kez yükle-iptal et → 11. yükleme hakkı `image_rate_limited` (iptal sınırı aşmıyor)
- [ ] İki sekmeden aynı yüklemeyi biri gönderirken diğeri iptal ediyor → ya mesaj fotoğraflı gönderiliyor ve dosya duruyor ya da gönderim reddediliyor; bozuk fotoğraf mesajı yok
- [ ] Gönderilmiş (bağlanmış) bir fotoğrafın kaydı için `cancel_chat_images` → boş liste; Storage silme denemesi → dosya duruyor
- [ ] Yalnızca fotoğraftan oluşan lobi mesajı kısıt hatası vermeden kaydediliyor

Hazırlık: A ve B arkadaş ve aynı herkese açık lobide; C ikisiyle de arkadaş değil ve lobide değil. Denemek için bir soru fotoğrafı (JPG/PNG), 5 MB'tan büyük bir fotoğraf, bir GIF/SVG/PDF.

İşaretli maddeler kullanıcının bildirdiği sonuçlardır (2026-11-29: lobi 7/7, DM 8/8, genel 5/5). Bildirilmeyen kısımlar ayrı maddelerde işaretsiz bırakıldı.

Gönderme:

- [x] Lobi: fotoğraf seçme ve önizleme
- [x] Lobi: yalnızca fotoğraf gönderme
- [x] Lobi: fotoğraf ve metin birlikte gönderme
- [x] Lobi: karşı hesap fotoğrafı F5 olmadan görüyor
- [x] Lobi: büyük fotoğraf önizlemesi
- [x] Lobi: F5 sonrası kalıcılık
- [x] Lobi: normal metin mesajları çalışmaya devam ediyor
- [x] DM: yalnızca fotoğraf gönderme
- [x] DM: fotoğraf ve metin birlikte gönderme
- [x] DM: anlık iletim (F5 olmadan)
- [x] DM: F5 sonrası kalıcılık
- [x] DM: büyük önizleme
- [x] DM: konuşma listesinde "Fotoğraf" yazıyor
- [ ] Büyük önizlemenin Escape, × ve arka plana tıklamayla ayrı ayrı kapanması (ayrıca bildirilmedi)
- [x] Seçilen fotoğrafı göndermeden kaldırma
- [ ] Kaldırılan fotoğraf yüklendiyse Storage'da dosya kalmıyor ve `chat_images.cancelled_at` dolu (ayrıca doğrulanmadı)
- [ ] Storage → `chat-images` → dosya boyutu ≤500 KB, uzun kenar ≤1600 px, uzantı `.webp` (veya `.jpg`)
- [ ] Telefonla çekilmiş, konumlu bir fotoğraf gönderildikten sonra indirilen dosyada EXIF/GPS bilgisi yok

Reddetme ve hata:

- [x] 5 MB'tan büyük dosya reddediliyor
- [x] Desteklenmeyen dosya türleri reddediliyor
- [ ] Uzantısı `.jpg` yapılmış metin dosyası → "fotoğraf olarak açılamadı"
- [ ] Yükleme sırasında interneti kes → anlaşılır hata; fotoğraf önizlemede kalıyor; bağlantı gelince tekrar Gönder çalışıyor
- [ ] 10 sn'de 6. mesaj (fotoğraflı) → hız sınırı; sonra tekrar Gönder aynı yüklemeyle gidiyor (Storage'da ikinci dosya yok)
- [ ] Kısa sürede 11. fotoğraf yükleme → "çok fazla fotoğraf yükledin"

Yetki (geliştirici araçlarıyla ayrıca hazırlanmalı):

- [ ] C, lobi fotoğrafının yolu için `createSignedUrl` → reddediliyor; A–B DM fotoğrafı için → reddediliyor
- [ ] B lobiden ayrılınca yeni imzalı URL alamıyor (eski URL'nin süresi dolana kadar çalışabileceği belgeli)
- [ ] C, A'nın bekleyen yükleme kimliğiyle `send_room_image_message` / `send_dm_image` → `image_not_available`
- [ ] A, lobi için aldığı yüklemeyi DM'de kullanmaya çalışıyor (veya tersi) → `image_not_available`
- [ ] A, bağlanmış bir fotoğrafı ikinci mesajda kullanmaya çalışıyor → `image_not_available`
- [ ] A, kendi bağlanmış fotoğrafını Storage API ile silmeye çalışıyor → silinmiyor; C, A'nın dosyasını silemiyor
- [ ] A başka bir kullanıcının yoluna (`room/.../<B>/...`) dosya yüklemeye çalışıyor → reddediliyor
- [ ] B, A'yı engelledikten sonra A fotoğraf gönderemiyor (`cannot_message`); eski fotoğraflar iki tarafa da görünüyor
- [ ] `chat_images` tablosu istemciden okunamıyor/yazılamıyor

Şikâyet ve temizlik:

- [ ] B, A'dan gelen fotoğraflı DM'yi şikâyet ediyor → `private.reports` kanıtında `image.path` var; `chat_images.retained_for_report = true`
- [ ] Lobi sohbeti fotoğrafı için şikâyet butonu yok (bilinen eksiklik)
- [ ] SQL Editor: `select private.mark_expired_chat_images();` hata vermeden sayı döndürüyor; ertesi gün `cron.job_run_details` → `succeeded`
- [ ] Sekmeyi yükleme sonrası göndermeden kapat → 15 dk sonra yeni bir fotoğraf yüklerken eski bekleyen dosya Storage'dan siliniyor

Arayüz ve uyumluluk:

- [ ] Fotoğraflar yüklenirken mesaj listesi zıplamıyor; eski mesajları okurken yeni fotoğraf gelince zorla aşağı kaydırılmıyor
- [x] DM: fotoğraflar arttıkça sayfa uzamıyor (sabit düzen korunuyor)
- [ ] 390px mobilde fotoğraf balonu ve önizleme taşmıyor (mobil doğrulanmadı)
- [ ] Network: ekranda görünmeyen eski fotoğraflar için imzalı URL istenmiyor; aynı fotoğraf için tekrar tekrar istek yok
- [x] DM: okunmamış mesaj sayısı fotoğraf mesajlarında çalışıyor
- [x] Profil fotoğrafları çalışmaya devam ediyor
- [x] Çalışma ve mola sayaçları çalışmaya devam ediyor
- [ ] Regresyon (ayrıca bildirilmedi): lobi daveti, sayfalama, arkadaşlık, engelleme/şikâyet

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
- Arkadaşlık ve profil sisteminde eşzamanlılık, doğrudan API/Storage yetki denemeleri ve Storage temizliği testleri yapılmadı.
- **[ÖNCELİKLİ — araştırma 2026-11-30 başladı; kod incelemesi tamamlandı, veritabanı teşhisi bekleniyor]** Ayrıntılar ve teşhis sorguları: "Araştırma — oturum kapatılmadan ayrılınca çalışma süresi" bölümü. Önceki not: **Çalışma süresi kaydedilmiyor gibi görünüyor:** kullanıcı çalışma oturumunu "Oturumu bitir" ile kapatmadan lobiden ayrıldığında veya siteyi kapattığında çalışma süresi kaydedilmiyor gibi görünüyor (kullanıcı bildirimi, 2026-11-29). Kesin nedeni belirlenmedi; düzeltilmedi. Araştırmada bakılacak yerler (doğrulanmadı, yalnızca başlangıç noktası): `leave_room` → `remove_member` → `finalize_session` akışı; bağlantısı kopan oturumun `expire_user_if_stale` ile son sinyal anında kapatılması ve `pg_cron` temizliği; `get_room_state` içindeki `today_focus_seconds` hesabının yalnızca kapanmış aralıkları sayması; istemcide gösterim (`getMemberTiming`, gün başlangıcı) ile veritabanındaki `study_sessions.focus_seconds` / `study_intervals` değerlerinin karşılaştırılması. Önce SQL Editor'da ilgili oturum ve aralık satırlarına bakılmalı.
- DM'de eşzamanlılık, doğrudan API/Realtime yetki denemeleri, bağlantı kesintisi ve mobil testleri yapılmadı.
- **Sohbet fotoğrafları** (uygulandı; temel testler 20/20; aşağıdakiler yayın öncesi eksiklikler ve doğrulanmamış riskler):
  - **İçerik moderasyonu yok:** fotoğraflar otomatik veya insan denetiminden geçmez. Sistem bu hâliyle çocuklar için güvenli kabul edilemez; gerçek kullanıcılardan önce moderasyon gereklidir.
  - MIME kontrolü (bucket ve sunucu) istemcinin bildirdiği türe dayanır, gerçek dosya içeriğini doğrulamaz; genişlik/yükseklik istemcinin bildirdiğidir. Kötü niyetli bir istemci yeniden kodlamayı atlayabilir (dosya yine ≤500 KB ve WebP/JPEG türüyle sınırlı, `<img>` ile gösterilir).
  - İmzalı URL süresi (10 dk) boyunca bağlantıya sahip olan herkes görseli açabilir; lobiden ayrılan biri elindeki URL'yi süresi dolana kadar kullanabilir.
  - Fiziksel Storage temizliği yok: süresi dolan lobi fotoğrafları ve yarım kalan yüklemeler erişime kapanır ama Storage'da kalır (sunucu işi/Edge Function gerekiyor). Hesap silinince fotoğraf dosyaları da kalır.
  - Lobi sohbeti mesajları (fotoğraflı dahil) şikâyet edilemez; yalnızca DM mesajları ve profiller.
  - Gönderim sırasında Storage nesnesinin metadata'sı (boyut, MIME) okunur; Storage'ın bu bilgiyi yükleme tamamlanınca yazdığı varsayılır (doğrulanmadı).
  - Lobi davet kartı gibi, fotoğraf durumu (kaldırıldı/süresi doldu) konuşma veya sohbet yeniden yüklenince güncellenir.
- **Şikâyet kaydının alınması moderasyon yapıldığı anlamına gelmez.** Şikâyetleri inceleyen bir yönetici paneli veya moderasyon süreci yok; gerçek kullanıcılara açılmadan önce kurulmalı.
- Engelleme lobi sohbetini ve lobileri kapsamaz: engellenen kişinin lobi sohbeti mesajları görünmeye devam eder ve aynı herkese açık lobiye katılabilir (desteklenmeyen koruma; lobi altyapısı değiştirilmedi).
- DM geçmişi otomatik silinmez; saklama süresi kararı bekliyor. Hesap silinince konuşmalar cascade ile silinir, şikâyet kanıtları kalır.
- Bildirim sinyali kaçırılırsa (Realtime kesintisi) yeni mesaj en geç ~2 dk içinde (kurtarma sorgusu) veya kanal yeniden bağlanınca gelir.
- Lobi davet kartındaki doluluk, konuşma yüklendiği andaki değerdir; katılma sırasında sunucu yeniden kontrol eder.
- Bir konuşmada okunmamış sayısı en fazla 99 olarak sayılır ("99+").
- **Gerçek kullanıcılara açılmadan önce gerekli:** kullanıcı engelleme, şikâyet (profil, fotoğraf, mesaj) ve moderasyon; uygunsuz fotoğraf/kullanıcı adı denetimi. Şu an hiçbiri yok.
- Profil fotoğrafları içerik denetiminden geçmiyor.
- Başkasının profil/avatar değişikliği lobi ve sohbette en geç ~3 dk, arkadaş listelerinde ~60 sn sonra görünür (anlık değil; hedef F5 gerektirmemek).
- Yükleme sırasında sekme kapanırsa Storage'da kullanılmayan bir dosya kalabilir; bir sonraki yüklemede temizlenir.
- Avatar kotası (klasörde 3 dosya) "en iyi çaba"dır: Storage API'nin nesne satırını tek transaction'da eklediği varsayımına dayanır, doğrulanmadı.
- Kalan dar yarış: kullanıcının kendisi, bir dosyayı profile bağlarken aynı dosyayı eşzamanlı olarak Storage API'den silerse (silme bağlanma commit edilmeden başladıysa) kendi avatarı bozulabilir. Uygulama bunu yapmaz; arayüz baş harflere/hazır avatara düşer.
- Profiller tablosu giriş yapmış herkese doğrudan okunabilir (arama RPC'sindeki 20 sınırı doğrudan SELECT'i kapsamaz). E-posta yok; prototip için kabul edildi. Gelişmiş profil bilgileri bu yüzden ayrı, API'ye kapalı `private.profile_details` tablosunda.
- **Gelişmiş profil / global lobi (2026-11-30) — bilinen eksikler ve yayın öncesi gerekenler:**
  - **Yaş doğrulaması yok** (yaş bilgisi toplanmıyor). Ortaokul/lise koruması kullanıcının beyan ettiği eğitim seviyesine dayanır; seviyesini boş bırakan veya farklı beyan eden reşit olmayan kullanıcıyı korumaz. Yayın öncesi yaş ve görünürlük politikası (ör. yaş beyanı, ebeveyn onayı, reşit olmayanlarda kurum bilgisinin tamamen kapatılması) gerekir.
  - **Küçük grup kuralı tam anonimlik sağlamaz.** Üniversite, şirket ve sınıf değerleri yalnızca lobide en az 3 aktif üye VE o değerde en az 2 kişi varsa gösterilir (dağılım, arama, filtre ve seçeneklerde aynı küme). Bu bir prototip eşiğidir: lobiye girip çıkan biri veya katılımcıları tanıyan biri dağılım değişimlerinden çıkarım yapabilir (yalnızca "Herkes" seçilmiş bilgiler; bunlar profilde de açıktır). Rol, eğitim seviyesi ve ülke her lobi boyutunda gösterilir.
  - **Ülke bilgisi herkese açıktır:** `public.profiles.country_code` giriş yapmış herkesçe doğrudan okunabilir; görünürlük ayarı yoktur ve lobi ülke dağılımında her lobi boyutunda kullanılır. Kullanıcı ülkeyi "Gösterme" seçerek kaldırabilir.
  - Arama RPC'si kopmuş kullanıcı temizliği yapmaz (pg_cron dakikada bir yapar); üye sayıları ve dağılımlar en fazla ~1 dk gecikmeli olabilir. Kapasite katılma RPC'lerinde sunucuda doğrulanır.
  - Kurum adı eşleştirmesi yalnızca yazım farklarını (büyük/küçük harf, Türkçe karakter, boşluk, noktalama, "Üniversitesi/Inc/Ltd" ekleri) giderir; kısaltmalar ("ODTÜ" ↔ "Orta Doğu Teknik Üniversitesi") ve farklı diller eşleşmez. Kurum listesi/doğrulaması yok.
  - Kurum ve rol bilgileri kullanıcı beyanıdır; içerik moderasyonu yok (uygunsuz kurum/uzmanlık metni şikâyet dışında denetlenmiyor).
  - Arama en yeni 200 açık lobiyi değerlendirir ve en fazla 50 sonuç döner; sayfalama yok. Dağılımlar anlık değil (en geç ~60 sn veya "Listeyi yenile").
  - Konuşulan diller profilde gösterilir ama lobi filtresinde kullanılmaz (filtre lobi çalışma dilidir — ürün kararı).
  - Mevcut lobinin dili sonradan değiştirilemez (lobi düzenleme yok).
  - Profilim sayfasında "Hakkımda" temel bilgilerle aynı kartta (aynı RPC ile kaydediliyor); planlanan bölüm sırasından küçük sapma (DESIGN.md §16.4).
- Aynı tarayıcıda çıkış anında başka bir sekme çıkış olayını almadan sinyal gönderirse kullanıcı ≤5 dk "Çevrim içi" görünebilir.
- Kullanıcı adı sınırsız değiştirilebilir; eski kullanıcı adı hemen başkası tarafından alınabilir.
- Çevrim içi durumu yaklaşıktır: arka planda bırakılan sekme ~5 dk sonra "Çevrim dışı" görünür; ağ kesilince sinyal gecikir.
- Arkadaşlık isteği bildirimi yok; gelen istekler Arkadaşlar sayfasında ve ana sayfa kartında görünür.
- Windows'ta bayrak emojisi yerine ülke kodu rozeti görünür.
- Bugünkü Odak yalnızca bugünün hedeflerini gösteriyor; tamamlanmamış dünkü hedeflerin ne olacağı kararlaştırılmadı.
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
- [x] Arkadaşlık ve profil özelleştirme sistemi (kullanıcı tarafından test edildi)
- [x] Kullanıcı arkadaşlık/profil migration'larını uyguladı; profil 10/10, arkadaşlık 13/13, otomatik güncelleme 5/5
- [ ] Arkadaşlık/profil: eşzamanlılık, doğrudan API/Storage yetki ve Storage temizliği testleri
- [ ] Gerçek kullanıcılardan önce: kullanıcı engelleme, şikâyet ve moderasyon
- [ ] **Bakım görevi:** hesap silindiğinde kullanıcının `avatars/<id>/` klasöründeki fotoğrafların Storage API ile temizlenmesi (ör. hesap silme akışında veya yetkili bir sunucu fonksiyonuyla; SQL ile `storage.objects` silinmez). Hesap silme akışı henüz yok

**Gelecekte değerlendirilecek ürün kararları (kullanıcı kararı, 2026-11-28; henüz kodlanmayacak):**

- [x] ~~Global lobi keşfi (2026-11-28 planı)~~ → aşağıdaki "Güncel geliştirme sırası" 5. görevle değiştirildi (lobiye ülke seçilmez; ülke katılımcı filtresidir)
- [x] Sade DM sistemi, kullanıcı engelleme ve şikâyet (2026-11-29)
- [x] Kullanıcı DM migration'ını uyguladı; kontrol sorgusu 9/9; mesajlaşma 10/10, masaüstü kaydırma, engelleme/şikâyet 12/12, lobi daveti 6/6
- [ ] DM mobil görünüm; DM eşzamanlılık, doğrudan API/Realtime yetki ve bağlantı kesintisi testleri
- [x] Oturum kapatılmadan lobiden/siteden ayrılınca çalışma süresinin kaydedilmemesi hatası kod düzeyinde kontrol edildi (2026-12-02; kayıp bulunamadı, düzeltme gerekmedi; gerçek veriyle doğrulama manuel testte)
- [x] Sohbet fotoğrafları (lobi + DM) (2026-11-29)
- [x] Kullanıcı fotoğraf migration'ını inceledi ve uyguladı; kontrol sorgusu 14/14; manuel testler 20/20
- [ ] Fotoğraf: ileri API güvenliği, eşzamanlılık, hız sınırı, Storage temizliği, EXIF, şikâyet kanıtı ve mobil testleri
- [ ] Sohbet fotoğrafları için fiziksel Storage temizliği (zamanlanmış Edge Function) ve içerik moderasyonu
- [ ] Lobi sohbeti mesajları için şikâyet desteği
- [ ] Gerçek kullanıcılardan önce: şikâyet inceleme/moderasyon süreci ve yönetici aracı
- [ ] DM mesaj saklama süresi kararı
- [ ] İleride değerlendirilecek: sohbette PDF paylaşımı (karar verilmedi; fotoğraf paylaşımı tamamlandı)

**Güncel geliştirme sırası (kesinleşmiş ürün planı, kullanıcı kararı 2026-11-29; ayrıntılar PROJECT_CONTEXT.md → "Kesinleşmiş Ürün Planı", tasarım DESIGN.md §16):**

1. [x] Fotoğraf paylaşımı — tamamlandı (`b964d59`)
2. [x] Çalışma süresi hatası kontrolü (2026-12-02; kodda kayıp yok, düzeltme gerekmedi)
3. [ ] (Kodlandı 2026-12-02; SQL ve testler bekliyor) Gerçek çalışma istatistikleri, gelişim ve günlük seri. Ustalık/XP/rozet bu aşamada kapsam dışı (kullanıcı kararı)
4. [ ] (Kodlandı 2026-11-30; SQL uygulanması ve testler bekliyor) Gelişmiş profil sistemi: en fazla 3 akademik/mesleki rol; üniversite, bölüm, eğitim seviyesi ve seviyeye bağlı sınıf/dönem; şirket ve uzmanlık alanı; birden fazla dil; bölümlü profil düzenleme/görüntüleme; tüm yeni alanlar isteğe bağlı ve gizlenebilir (API düzeyinde); reşit olmayanlar için kimlik tespitini önleyen kurallar
5. [ ] (Kodlandı 2026-11-30; SQL uygulanması ve testler bekliyor) Global lobi arama ve filtreleme: lobinin çalışma dili; ad/konu/üniversite/şirket araması; dil, katılımcı ülkesi, üniversite, şirket, rol, eğitim seviyesi, sınıf, konu ve boş kapasite filtreleri (varsayılan lobi geneli eşleşme); katılmadan görülen dağılımlı lobi kartları; özel lobiler hariç; N+1 yok, dağılımlar sunucuda güncel profillerden
6. [ ] Nihai arayüz tasarımı
7. [ ] Güvenlik, moderasyon, fiziksel Storage temizliği ve performans optimizasyonu
8. [ ] Yayınlama ve canlı site testleri
9. [ ] Hackathon sunumu ve tanıtım videosu

**Önceki "sonraki aşamalara bırakılanlar" (günlük seri, ustalık) artık 3. görev.** Türkiye Çalışma Ormanı haritası iptal. Rozet ve ödüller şimdilik kapsam dışı.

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
| 2026-11-29 | DM konuşma paneli ve sayfa, mesaj sayısı arttıkça dikey uzuyordu (kullanıcının manuel testi) | Mesaj listesi `flex: 1` idi ama üst kapsayıcıların yüksekliği belirsizdi (kartlar içeriğe göre büyüyordu); flex-basis 0 olan öğe içerikle uzadı, sabit yükseklik etkisiz kaldı | Düzen ekran yüksekliğine sabitlendi; yükseklik zincirinde `min-height: 0`; yalnızca mesaj ve konuşma listeleri `overflow-y: auto`. Başa eklemede kaydırma konumu ilk mesaj kimliğine göre korunuyor |
| 2026-11-28 | Bugünkü Odak kartı çok hedef eklenince uzuyor, yanındaki kartların boyutunu bozuyordu (kullanıcının manuel testi) | Liste yüksekliği içerik kadar büyüyor ve grid satırını uzatıyordu | Liste alanına sabit yükseklik ve `overflow-y: auto`; başlık, ilerleme çubuğu ve form sabit (DESIGN.md §15.1). Görsel doğrulama kullanıcıda |
| 2026-11-28 | Headless Chrome ekran görüntüsü komutu takıldı (60 sn zaman aşımı) | `--virtual-time-budget` seçeneği, Vite geliştirme sunucusunun açık tuttuğu HMR bağlantısı nedeniyle bitmiyor olabilir (doğrulanmadı) | Komut durduruldu; kullanıcının isteğiyle otomatik görsel test atlandı |
| 2026-11-28 | `vite preview` başlatılamadı: "Found another Vite preview process" | Önceki oturumda başlatılan önizleme sunucusu kapanmamıştı (arka plan görevi durdurulsa da alt süreç çalışmaya devam etmişti) | Var olan sunucu ekran görüntüleri için kullanıldı, ardından süreç kapatıldı |
| 2026-11-28 | 1440px'te "Bugünkü Odak" başlığı iki satıra kırılıyordu | Dar sütunda başlık ile sayaç aynı satıra sığmıyordu | `.card-header` satır kaydırmalı yapıldı, başlık daralmıyor |
