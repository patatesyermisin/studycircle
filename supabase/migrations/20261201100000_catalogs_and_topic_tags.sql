-- StudyCircle: üniversite ve bölüm katalogları, lobi çalışma konusu etiketleri
--
-- Ön koşullar (uygulanmış olmalı): 20261130100000_profile_details.sql,
--   20261130100100_global_lobby_search.sql. Bu dosya ONLARDAN SONRA çalıştırılır.
-- Önceden uygulanmış migration'lar değiştirilmedi; aşağıdaki fonksiyonlar aynı imzayla
-- "create or replace" edilir (davranış korunur, yalnızca belirtilen alanlar eklenir).
--
-- Kararlar
-- * Kataloglar YEREL ve başlangıç listesidir; eksiksiz/resmî bir liste değildir, harici API yoktur.
--   Kayıtlar istemcideki src/lib/catalog/*.js dosyalarından üretildi (anahtarlar aynı olmalı).
--   Katalog değişirse yeni bir migration ile eklenir; anahtarlar değiştirilmez/silinmez.
-- * Üniversite: profilde katalogdan seçilirse university_id saklanır, görünen ad katalogdaki
--   standart addır ve dağılım/filtre anahtarı 'cat:<anahtar>' olur (ODTÜ = METU = Orta Doğu Teknik
--   Üniversitesi). Elle girilen ad katalogdaki bir ad/kısaltmayla birebir (normalleştirilmiş) eşleşirse
--   otomatik olarak katalog kaydına bağlanır; eşleşmezse serbest metin olarak korunur (anahtar: eski
--   normalleştirme). Mevcut kayıtlar silinmez; eşleşenler katalog kaydına bağlanır.
-- * Bölüm: katalogdan seçilirse department_id (kod listesi sunucuda doğrulanır), aksi hâlde serbest metin.
-- * Konu etiketleri LOBİYE aittir (kurucu seçer, en fazla 3; katılımcı profillerinden türetilmez).
--   Eski lobilerde boş dizi; serbest konu metni ("özel konu açıklaması") korunur.
-- * Gizlilik kuralları değişmedi: dağılım, arama, filtre ve seçenekler yalnızca 'everyone' bilgileri
--   ve küçük grup kuralını (kurum/sınıf: lobide >= 3 üye VE değerde >= 2 kişi) kullanır. Özel lobiler
--   hiçbir sonuca girmez. Bu kurallar tam anonimlik sağlamaz.

-- 1) Arama normalleştirmesi (istemcide src/lib/textSearch.js → normalizeSearch ile aynı amaç) -------

create or replace function private.normalize_search(p_text text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select nullif(btrim(regexp_replace(
    lower(translate(coalesce(p_text, ''),
      'ÇĞİIÖŞÜÂÎÛçğıöşüâîûÉÈÊËéèêëÁÀÄáàäÓÒÕóòõÚÙúùÑñ',
      'CGIIOSUAIUcgiosuaiuEEEEeeeeAAAaaaOOOoooUUuuNn')),
    '[^a-z0-9]+', ' ', 'g')), '');
$$;

revoke all on function private.normalize_search(text) from public, anon, authenticated;

-- Arama terimi bir anahtar listesindeki herhangi bir terimle eşleşiyor mu? Kısa terimler (< 3) yalnızca
-- birebir eşleşir (ör. "EE", "CS"); uzunlarda kelime başından eşleşme (ör. "calc" → "calculus i").
create or replace function private.terms_match(p_keys text[], p_query text)
returns boolean
language sql
immutable
parallel safe
set search_path = ''
as $$
  select p_query is not null and exists (
    select 1 from unnest(p_keys) as k
    where k = p_query
       or (char_length(p_query) >= 3 and (k like p_query || '%' or k like '% ' || p_query || '%'))
  );
$$;

revoke all on function private.terms_match(text[], text) from public, anon, authenticated;

-- 2) Üniversite kataloğu --------------------------------------------------------------------

create table if not exists private.university_catalog (
  id text primary key,
  name text not null,
  country_code text not null,
  aliases text[] not null default '{}',
  -- normalize_institution(ad ve alternatif adlar); eşleştirme ve arama için.
  match_keys text[] not null default '{}'
);

comment on table private.university_catalog is
  'Yerel üniversite kataloğu (başlangıç listesi, resmî değil). Kaynak: src/lib/catalog/universities.js';

alter table private.university_catalog enable row level security;
revoke all on table private.university_catalog from public, anon, authenticated;

insert into private.university_catalog (id, name, country_code, aliases)
values
  ('tr-metu', 'Orta Doğu Teknik Üniversitesi', 'TR', array['ODTÜ', 'METU', 'Middle East Technical University']),
  ('tr-itu', 'İstanbul Teknik Üniversitesi', 'TR', array['İTÜ', 'ITU', 'Istanbul Technical University']),
  ('tr-boun', 'Boğaziçi Üniversitesi', 'TR', array['BOUN', 'Bogazici University', 'Boğaziçi']),
  ('tr-bilkent', 'İhsan Doğramacı Bilkent Üniversitesi', 'TR', array['Bilkent', 'Bilkent University']),
  ('tr-koc', 'Koç Üniversitesi', 'TR', array['Koç', 'Koc University', 'KU']),
  ('tr-sabanci', 'Sabancı Üniversitesi', 'TR', array['Sabancı', 'Sabanci University', 'SU']),
  ('tr-hacettepe', 'Hacettepe Üniversitesi', 'TR', array['Hacettepe', 'Hacettepe University', 'HÜ']),
  ('tr-ytu', 'Yıldız Teknik Üniversitesi', 'TR', array['YTÜ', 'YTU', 'Yildiz Technical University']),
  ('tr-istanbul', 'İstanbul Üniversitesi', 'TR', array['İÜ', 'Istanbul University']),
  ('tr-iuc', 'İstanbul Üniversitesi-Cerrahpaşa', 'TR', array['İÜC', 'Cerrahpaşa', 'Istanbul University-Cerrahpasa']),
  ('tr-ankara', 'Ankara Üniversitesi', 'TR', array['Ankara University']),
  ('tr-gazi', 'Gazi Üniversitesi', 'TR', array['Gazi', 'Gazi University']),
  ('tr-marmara', 'Marmara Üniversitesi', 'TR', array['Marmara', 'Marmara University']),
  ('tr-ege', 'Ege Üniversitesi', 'TR', array['Ege University']),
  ('tr-deu', 'Dokuz Eylül Üniversitesi', 'TR', array['DEÜ', 'DEU', 'Dokuz Eylul University']),
  ('tr-gtu', 'Gebze Teknik Üniversitesi', 'TR', array['GTÜ', 'GTU', 'Gebze Technical University']),
  ('tr-tobb', 'TOBB Ekonomi ve Teknoloji Üniversitesi', 'TR', array['TOBB ETÜ', 'TOBB ETU', 'TOBB University of Economics and Technology']),
  ('tr-iyte', 'İzmir Yüksek Teknoloji Enstitüsü', 'TR', array['İYTE', 'IYTE', 'IZTECH', 'Izmir Institute of Technology']),
  ('tr-ktu', 'Karadeniz Teknik Üniversitesi', 'TR', array['KTÜ', 'KTU', 'Karadeniz Technical University']),
  ('tr-galatasaray', 'Galatasaray Üniversitesi', 'TR', array['GSÜ', 'Galatasaray University']),
  ('tr-anadolu', 'Anadolu Üniversitesi', 'TR', array['Anadolu University']),
  ('tr-ataturk', 'Atatürk Üniversitesi', 'TR', array['Ataturk University']),
  ('tr-akdeniz', 'Akdeniz Üniversitesi', 'TR', array['Akdeniz University']),
  ('tr-cukurova', 'Çukurova Üniversitesi', 'TR', array['ÇÜ', 'Cukurova University']),
  ('tr-erciyes', 'Erciyes Üniversitesi', 'TR', array['Erciyes University']),
  ('tr-selcuk', 'Selçuk Üniversitesi', 'TR', array['Selcuk University']),
  ('tr-uludag', 'Bursa Uludağ Üniversitesi', 'TR', array['Uludağ', 'Uludag University']),
  ('tr-btu', 'Bursa Teknik Üniversitesi', 'TR', array['BTÜ', 'Bursa Technical University']),
  ('tr-sakarya', 'Sakarya Üniversitesi', 'TR', array['SAÜ', 'Sakarya University']),
  ('tr-subu', 'Sakarya Uygulamalı Bilimler Üniversitesi', 'TR', array['SUBÜ']),
  ('tr-kocaeli', 'Kocaeli Üniversitesi', 'TR', array['KOÜ', 'Kocaeli University']),
  ('tr-pamukkale', 'Pamukkale Üniversitesi', 'TR', array['PAÜ', 'Pamukkale University']),
  ('tr-sdu', 'Süleyman Demirel Üniversitesi', 'TR', array['SDÜ', 'Suleyman Demirel University']),
  ('tr-omu', 'Ondokuz Mayıs Üniversitesi', 'TR', array['OMÜ', 'Ondokuz Mayis University']),
  ('tr-esogu', 'Eskişehir Osmangazi Üniversitesi', 'TR', array['ESOGÜ', 'Eskisehir Osmangazi University']),
  ('tr-estu', 'Eskişehir Teknik Üniversitesi', 'TR', array['ESTÜ', 'Eskisehir Technical University']),
  ('tr-inonu', 'İnönü Üniversitesi', 'TR', array['Inonu University']),
  ('tr-firat', 'Fırat Üniversitesi', 'TR', array['Firat University']),
  ('tr-dicle', 'Dicle Üniversitesi', 'TR', array['Dicle University']),
  ('tr-harran', 'Harran Üniversitesi', 'TR', array['Harran University']),
  ('tr-gaziantep', 'Gaziantep Üniversitesi', 'TR', array['GAÜN', 'Gaziantep University']),
  ('tr-gibtu', 'Gaziantep İslam Bilim ve Teknoloji Üniversitesi', 'TR', array['GİBTÜ']),
  ('tr-mersin', 'Mersin Üniversitesi', 'TR', array['Mersin University']),
  ('tr-tarsus', 'Tarsus Üniversitesi', 'TR', array['Tarsus University']),
  ('tr-trakya', 'Trakya Üniversitesi', 'TR', array['Trakya University']),
  ('tr-comu', 'Çanakkale Onsekiz Mart Üniversitesi', 'TR', array['ÇOMÜ', 'Canakkale Onsekiz Mart University']),
  ('tr-balikesir', 'Balıkesir Üniversitesi', 'TR', array['Balikesir University']),
  ('tr-bandirma', 'Bandırma Onyedi Eylül Üniversitesi', 'TR', array['BANÜ']),
  ('tr-mcbu', 'Manisa Celal Bayar Üniversitesi', 'TR', array['MCBÜ', 'Celal Bayar']),
  ('tr-adu', 'Aydın Adnan Menderes Üniversitesi', 'TR', array['ADÜ', 'Adnan Menderes']),
  ('tr-mu', 'Muğla Sıtkı Koçman Üniversitesi', 'TR', array['MSKÜ', 'Mugla Sitki Kocman University']),
  ('tr-ikc', 'İzmir Katip Çelebi Üniversitesi', 'TR', array['İKÇÜ', 'Izmir Katip Celebi University']),
  ('tr-idu', 'İzmir Demokrasi Üniversitesi', 'TR', array['İDÜ']),
  ('tr-bakircay', 'İzmir Bakırçay Üniversitesi', 'TR', array['Bakırçay']),
  ('tr-medeniyet', 'İstanbul Medeniyet Üniversitesi', 'TR', array['İMÜ', 'Istanbul Medeniyet University']),
  ('tr-msgsu', 'Mimar Sinan Güzel Sanatlar Üniversitesi', 'TR', array['MSGSÜ', 'Mimar Sinan']),
  ('tr-tau', 'Türk-Alman Üniversitesi', 'TR', array['TAÜ', 'Turkish-German University', 'Türkisch-Deutsche Universität']),
  ('tr-sbu', 'Sağlık Bilimleri Üniversitesi', 'TR', array['SBÜ', 'University of Health Sciences Turkey']),
  ('tr-aybu', 'Ankara Yıldırım Beyazıt Üniversitesi', 'TR', array['AYBÜ', 'Ankara Yildirim Beyazit University']),
  ('tr-ahbvu', 'Ankara Hacı Bayram Veli Üniversitesi', 'TR', array['AHBVÜ', 'Haci Bayram Veli']),
  ('tr-asbu', 'Ankara Sosyal Bilimler Üniversitesi', 'TR', array['ASBÜ']),
  ('tr-mgu', 'Ankara Müzik ve Güzel Sanatlar Üniversitesi', 'TR', array['MGÜ']),
  ('tr-kku', 'Kırıkkale Üniversitesi', 'TR', array['Kirikkale University']),
  ('tr-ktun', 'Konya Teknik Üniversitesi', 'TR', array['KTÜN', 'Konya Technical University']),
  ('tr-neu', 'Necmettin Erbakan Üniversitesi', 'TR', array['NEÜ', 'Necmettin Erbakan University']),
  ('tr-kayseri', 'Kayseri Üniversitesi', 'TR', array['Kayseri University']),
  ('tr-nevsehir', 'Nevşehir Hacı Bektaş Veli Üniversitesi', 'TR', array['NEVÜ']),
  ('tr-ohu', 'Niğde Ömer Halisdemir Üniversitesi', 'TR', array['NÖHÜ', 'Omer Halisdemir']),
  ('tr-aksaray', 'Aksaray Üniversitesi', 'TR', array['Aksaray University']),
  ('tr-kmu', 'Karamanoğlu Mehmetbey Üniversitesi', 'TR', array['KMÜ']),
  ('tr-cumhuriyet', 'Sivas Cumhuriyet Üniversitesi', 'TR', array['Cumhuriyet University']),
  ('tr-sivasbtu', 'Sivas Bilim ve Teknoloji Üniversitesi', 'TR', array['SBTÜ']),
  ('tr-gop', 'Tokat Gaziosmanpaşa Üniversitesi', 'TR', array['GOP', 'Gaziosmanpasa University']),
  ('tr-amasya', 'Amasya Üniversitesi', 'TR', array['Amasya University']),
  ('tr-hitit', 'Hitit Üniversitesi', 'TR', array['Hitit University']),
  ('tr-bozok', 'Yozgat Bozok Üniversitesi', 'TR', array['Bozok']),
  ('tr-ahievran', 'Kırşehir Ahi Evran Üniversitesi', 'TR', array['Ahi Evran']),
  ('tr-cankiri', 'Çankırı Karatekin Üniversitesi', 'TR', array['Karatekin']),
  ('tr-kastamonu', 'Kastamonu Üniversitesi', 'TR', array['Kastamonu University']),
  ('tr-sinop', 'Sinop Üniversitesi', 'TR', array['Sinop University']),
  ('tr-samsun', 'Samsun Üniversitesi', 'TR', array['Samsun University']),
  ('tr-ordu', 'Ordu Üniversitesi', 'TR', array['Ordu University']),
  ('tr-giresun', 'Giresun Üniversitesi', 'TR', array['Giresun University']),
  ('tr-trabzon', 'Trabzon Üniversitesi', 'TR', array['Trabzon University']),
  ('tr-rteu', 'Recep Tayyip Erdoğan Üniversitesi', 'TR', array['RTEÜ']),
  ('tr-artvin', 'Artvin Çoruh Üniversitesi', 'TR', array['Artvin Coruh University']),
  ('tr-gumushane', 'Gümüşhane Üniversitesi', 'TR', array['Gumushane University']),
  ('tr-bayburt', 'Bayburt Üniversitesi', 'TR', array['Bayburt University']),
  ('tr-erzincan', 'Erzincan Binali Yıldırım Üniversitesi', 'TR', array['EBYÜ']),
  ('tr-etu', 'Erzurum Teknik Üniversitesi', 'TR', array['ETÜ Erzurum', 'Erzurum Technical University']),
  ('tr-kafkas', 'Kafkas Üniversitesi', 'TR', array['Kafkas University']),
  ('tr-ardahan', 'Ardahan Üniversitesi', 'TR', array['Ardahan University']),
  ('tr-igdir', 'Iğdır Üniversitesi', 'TR', array['Igdir University']),
  ('tr-agri', 'Ağrı İbrahim Çeçen Üniversitesi', 'TR', array['AİÇÜ']),
  ('tr-yyu', 'Van Yüzüncü Yıl Üniversitesi', 'TR', array['YYÜ', 'Yuzuncu Yil University']),
  ('tr-mus', 'Muş Alparslan Üniversitesi', 'TR', array['Mus Alparslan University']),
  ('tr-bitlis', 'Bitlis Eren Üniversitesi', 'TR', array['BEÜ Bitlis']),
  ('tr-bingol', 'Bingöl Üniversitesi', 'TR', array['Bingol University']),
  ('tr-munzur', 'Munzur Üniversitesi', 'TR', array['Munzur University']),
  ('tr-batman', 'Batman Üniversitesi', 'TR', array['Batman University']),
  ('tr-siirt', 'Siirt Üniversitesi', 'TR', array['Siirt University']),
  ('tr-sirnak', 'Şırnak Üniversitesi', 'TR', array['Sirnak University']),
  ('tr-hakkari', 'Hakkari Üniversitesi', 'TR', array['Hakkari University']),
  ('tr-artuklu', 'Mardin Artuklu Üniversitesi', 'TR', array['Artuklu']),
  ('tr-adiyaman', 'Adıyaman Üniversitesi', 'TR', array['Adiyaman University']),
  ('tr-ksu', 'Kahramanmaraş Sütçü İmam Üniversitesi', 'TR', array['KSÜ', 'Sutcu Imam']),
  ('tr-istiklal', 'Kahramanmaraş İstiklal Üniversitesi', 'TR', array['İstiklal']),
  ('tr-mku', 'Hatay Mustafa Kemal Üniversitesi', 'TR', array['MKÜ', 'Mustafa Kemal University']),
  ('tr-iste', 'İskenderun Teknik Üniversitesi', 'TR', array['İSTE', 'Iskenderun Technical University']),
  ('tr-osmaniye', 'Osmaniye Korkut Ata Üniversitesi', 'TR', array['OKÜ', 'Korkut Ata']),
  ('tr-atu', 'Adana Alparslan Türkeş Bilim ve Teknoloji Üniversitesi', 'TR', array['ATÜ Adana']),
  ('tr-kilis', 'Kilis 7 Aralık Üniversitesi', 'TR', array['Kilis 7 Aralik']),
  ('tr-turgutozal', 'Malatya Turgut Özal Üniversitesi', 'TR', array['Turgut Özal']),
  ('tr-aku', 'Afyon Kocatepe Üniversitesi', 'TR', array['AKÜ', 'Afyon Kocatepe University']),
  ('tr-afsu', 'Afyonkarahisar Sağlık Bilimleri Üniversitesi', 'TR', array['AFSÜ']),
  ('tr-dpu', 'Kütahya Dumlupınar Üniversitesi', 'TR', array['DPÜ', 'Dumlupinar University']),
  ('tr-ksbu', 'Kütahya Sağlık Bilimleri Üniversitesi', 'TR', array['KSBÜ']),
  ('tr-usak', 'Uşak Üniversitesi', 'TR', array['Usak University']),
  ('tr-mehmetakif', 'Burdur Mehmet Akif Ersoy Üniversitesi', 'TR', array['MAKÜ', 'Mehmet Akif Ersoy']),
  ('tr-isubu', 'Isparta Uygulamalı Bilimler Üniversitesi', 'TR', array['ISUBÜ']),
  ('tr-alku', 'Alanya Alaaddin Keykubat Üniversitesi', 'TR', array['ALKÜ']),
  ('tr-bilecik', 'Bilecik Şeyh Edebali Üniversitesi', 'TR', array['BŞEÜ', 'Seyh Edebali']),
  ('tr-ibu', 'Bolu Abant İzzet Baysal Üniversitesi', 'TR', array['BAİBÜ', 'Abant Izzet Baysal']),
  ('tr-duzce', 'Düzce Üniversitesi', 'TR', array['Duzce University']),
  ('tr-beun', 'Zonguldak Bülent Ecevit Üniversitesi', 'TR', array['BEÜN', 'Bulent Ecevit University']),
  ('tr-karabuk', 'Karabük Üniversitesi', 'TR', array['Karabuk University']),
  ('tr-bartin', 'Bartın Üniversitesi', 'TR', array['Bartin University']),
  ('tr-yalova', 'Yalova Üniversitesi', 'TR', array['Yalova University']),
  ('tr-nku', 'Tekirdağ Namık Kemal Üniversitesi', 'TR', array['NKÜ', 'Namik Kemal University']),
  ('tr-klu', 'Kırklareli Üniversitesi', 'TR', array['Kirklareli University']),
  ('tr-agu', 'Abdullah Gül Üniversitesi', 'TR', array['AGÜ', 'Abdullah Gul University']),
  ('tr-atilim', 'Atılım Üniversitesi', 'TR', array['Atilim University']),
  ('tr-baskent', 'Başkent Üniversitesi', 'TR', array['Baskent University']),
  ('tr-cankaya', 'Çankaya Üniversitesi', 'TR', array['Cankaya University']),
  ('tr-tedu', 'TED Üniversitesi', 'TR', array['TEDÜ', 'TED University']),
  ('tr-ufuk', 'Ufuk Üniversitesi', 'TR', array['Ufuk University']),
  ('tr-ostim', 'OSTİM Teknik Üniversitesi', 'TR', array['Ostim Technical University']),
  ('tr-lokmanhekim', 'Lokman Hekim Üniversitesi', 'TR', array['Lokman Hekim University']),
  ('tr-ankarabilim', 'Ankara Bilim Üniversitesi', 'TR', array['Ankara Science University']),
  ('tr-ankaramedipol', 'Ankara Medipol Üniversitesi', 'TR', array['Ankara Medipol University']),
  ('tr-bau', 'Bahçeşehir Üniversitesi', 'TR', array['BAU', 'Bahcesehir University']),
  ('tr-bilgi', 'İstanbul Bilgi Üniversitesi', 'TR', array['Bilgi', 'Istanbul Bilgi University']),
  ('tr-khas', 'Kadir Has Üniversitesi', 'TR', array['KHAS', 'Kadir Has University']),
  ('tr-ozyegin', 'Özyeğin Üniversitesi', 'TR', array['ÖzÜ', 'Ozyegin University']),
  ('tr-yeditepe', 'Yeditepe Üniversitesi', 'TR', array['Yeditepe University']),
  ('tr-mef', 'MEF Üniversitesi', 'TR', array['MEF University']),
  ('tr-medipol', 'İstanbul Medipol Üniversitesi', 'TR', array['Medipol', 'Istanbul Medipol University']),
  ('tr-acibadem', 'Acıbadem Mehmet Ali Aydınlar Üniversitesi', 'TR', array['Acıbadem', 'Acibadem University']),
  ('tr-bezmialem', 'Bezmiâlem Vakıf Üniversitesi', 'TR', array['Bezmialem']),
  ('tr-altinbas', 'Altınbaş Üniversitesi', 'TR', array['Altinbas University']),
  ('tr-aydin', 'İstanbul Aydın Üniversitesi', 'TR', array['İAÜ', 'Istanbul Aydin University']),
  ('tr-beykent', 'Beykent Üniversitesi', 'TR', array['Beykent University']),
  ('tr-dogus', 'Doğuş Üniversitesi', 'TR', array['Dogus University']),
  ('tr-isik', 'Işık Üniversitesi', 'TR', array['FMV Işık', 'Isik University']),
  ('tr-halic', 'Haliç Üniversitesi', 'TR', array['Halic University']),
  ('tr-ibnhaldun', 'İbn Haldun Üniversitesi', 'TR', array['Ibn Haldun University']),
  ('tr-gelisim', 'İstanbul Gelişim Üniversitesi', 'TR', array['Gelişim', 'Istanbul Gelisim University']),
  ('tr-kultur', 'İstanbul Kültür Üniversitesi', 'TR', array['İKÜ', 'Istanbul Kultur University']),
  ('tr-okan', 'İstanbul Okan Üniversitesi', 'TR', array['Okan', 'Istanbul Okan University']),
  ('tr-izu', 'İstanbul Sabahattin Zaim Üniversitesi', 'TR', array['İZÜ', 'Sabahattin Zaim']),
  ('tr-ticaret', 'İstanbul Ticaret Üniversitesi', 'TR', array['İTİCÜ', 'Istanbul Commerce University']),
  ('tr-29mayis', 'İstanbul 29 Mayıs Üniversitesi', 'TR', array['29 Mayıs']),
  ('tr-istinye', 'İstinye Üniversitesi', 'TR', array['Istinye University']),
  ('tr-arel', 'İstanbul Arel Üniversitesi', 'TR', array['Arel']),
  ('tr-rumeli', 'İstanbul Rumeli Üniversitesi', 'TR', array['Rumeli']),
  ('tr-atlas', 'İstanbul Atlas Üniversitesi', 'TR', array['Atlas University']),
  ('tr-esenyurt', 'İstanbul Esenyurt Üniversitesi', 'TR', array['Esenyurt']),
  ('tr-maltepe', 'Maltepe Üniversitesi', 'TR', array['Maltepe University']),
  ('tr-nisantasi', 'Nişantaşı Üniversitesi', 'TR', array['Nisantasi University']),
  ('tr-pirireis', 'Piri Reis Üniversitesi', 'TR', array['Piri Reis University']),
  ('tr-uskudar', 'Üsküdar Üniversitesi', 'TR', array['Uskudar University']),
  ('tr-yeniyuzyil', 'İstanbul Yeni Yüzyıl Üniversitesi', 'TR', array['Yeni Yüzyıl']),
  ('tr-biruni', 'Biruni Üniversitesi', 'TR', array['Biruni University']),
  ('tr-demiroglu', 'Demiroğlu Bilim Üniversitesi', 'TR', array['Demiroglu Science University']),
  ('tr-fenerbahce', 'Fenerbahçe Üniversitesi', 'TR', array['Fenerbahce University']),
  ('tr-beykoz', 'Beykoz Üniversitesi', 'TR', array['Beykoz University']),
  ('tr-ieu', 'İzmir Ekonomi Üniversitesi', 'TR', array['İEÜ', 'Izmir University of Economics']),
  ('tr-yasar', 'Yaşar Üniversitesi', 'TR', array['Yasar University']),
  ('tr-hku', 'Hasan Kalyoncu Üniversitesi', 'TR', array['Hasan Kalyoncu University']),
  ('tr-sanko', 'SANKO Üniversitesi', 'TR', array['Sanko University']),
  ('tr-karatay', 'KTO Karatay Üniversitesi', 'TR', array['KTO Karatay']),
  ('tr-gidatarim', 'Konya Gıda ve Tarım Üniversitesi', 'TR', array['KGTÜ']),
  ('tr-antalyabilim', 'Antalya Bilim Üniversitesi', 'TR', array['Antalya Bilim University']),
  ('tr-toros', 'Toros Üniversitesi', 'TR', array['Toros University']),
  ('tr-cag', 'Çağ Üniversitesi', 'TR', array['Cag University']),
  ('tr-nny', 'Nuh Naci Yazgan Üniversitesi', 'TR', array['NNYÜ']),
  ('tr-avrasya', 'Avrasya Üniversitesi', 'TR', array['Avrasya University']),
  ('tr-kapadokya', 'Kapadokya Üniversitesi', 'TR', array['Kapadokya University']),
  ('tr-mudanya', 'Mudanya Üniversitesi', 'TR', array['Mudanya University']),
  ('us-mit', 'Massachusetts Institute of Technology', 'US', array['MIT']),
  ('us-stanford', 'Stanford University', 'US', array['Stanford']),
  ('us-harvard', 'Harvard University', 'US', array['Harvard']),
  ('us-berkeley', 'University of California, Berkeley', 'US', array['UC Berkeley', 'Berkeley', 'UCB']),
  ('us-ucla', 'University of California, Los Angeles', 'US', array['UCLA']),
  ('us-ucsd', 'University of California, San Diego', 'US', array['UCSD', 'UC San Diego']),
  ('us-caltech', 'California Institute of Technology', 'US', array['Caltech']),
  ('us-cmu', 'Carnegie Mellon University', 'US', array['CMU', 'Carnegie Mellon']),
  ('us-princeton', 'Princeton University', 'US', array['Princeton']),
  ('us-yale', 'Yale University', 'US', array['Yale']),
  ('us-columbia', 'Columbia University', 'US', array['Columbia']),
  ('us-uchicago', 'University of Chicago', 'US', array['UChicago']),
  ('us-upenn', 'University of Pennsylvania', 'US', array['UPenn', 'Penn']),
  ('us-cornell', 'Cornell University', 'US', array['Cornell']),
  ('us-jhu', 'Johns Hopkins University', 'US', array['JHU', 'Johns Hopkins']),
  ('us-umich', 'University of Michigan', 'US', array['UMich', 'Michigan']),
  ('us-gatech', 'Georgia Institute of Technology', 'US', array['Georgia Tech', 'GT']),
  ('us-uiuc', 'University of Illinois Urbana-Champaign', 'US', array['UIUC']),
  ('us-utaustin', 'University of Texas at Austin', 'US', array['UT Austin']),
  ('us-uw', 'University of Washington', 'US', array['UW Seattle']),
  ('us-nyu', 'New York University', 'US', array['NYU']),
  ('us-duke', 'Duke University', 'US', array['Duke']),
  ('us-northwestern', 'Northwestern University', 'US', array['Northwestern']),
  ('us-purdue', 'Purdue University', 'US', array['Purdue']),
  ('us-brown', 'Brown University', 'US', array['Brown']),
  ('gb-oxford', 'University of Oxford', 'GB', array['Oxford']),
  ('gb-cambridge', 'University of Cambridge', 'GB', array['Cambridge']),
  ('gb-imperial', 'Imperial College London', 'GB', array['Imperial', 'ICL']),
  ('gb-ucl', 'University College London', 'GB', array['UCL']),
  ('gb-lse', 'London School of Economics and Political Science', 'GB', array['LSE']),
  ('gb-kcl', 'King''s College London', 'GB', array['KCL', 'Kings College London']),
  ('gb-edinburgh', 'University of Edinburgh', 'GB', array['Edinburgh']),
  ('gb-manchester', 'University of Manchester', 'GB', array['Manchester']),
  ('gb-warwick', 'University of Warwick', 'GB', array['Warwick']),
  ('ie-tcd', 'Trinity College Dublin', 'IE', array['TCD']),
  ('ch-ethz', 'ETH Zürich', 'CH', array['ETH', 'ETH Zurich', 'Swiss Federal Institute of Technology Zurich']),
  ('ch-epfl', 'École Polytechnique Fédérale de Lausanne', 'CH', array['EPFL']),
  ('ch-uzh', 'Universität Zürich', 'CH', array['UZH', 'University of Zurich']),
  ('de-tum', 'Technische Universität München', 'DE', array['TUM', 'TU Munich', 'Technical University of Munich']),
  ('de-lmu', 'Ludwig-Maximilians-Universität München', 'DE', array['LMU', 'LMU Munich']),
  ('de-rwth', 'RWTH Aachen', 'DE', array['RWTH', 'RWTH Aachen University']),
  ('de-tuberlin', 'Technische Universität Berlin', 'DE', array['TU Berlin']),
  ('de-kit', 'Karlsruher Institut für Technologie', 'DE', array['KIT', 'Karlsruhe Institute of Technology']),
  ('de-heidelberg', 'Universität Heidelberg', 'DE', array['Heidelberg University']),
  ('de-hu', 'Humboldt-Universität zu Berlin', 'DE', array['HU Berlin', 'Humboldt University of Berlin']),
  ('de-fu', 'Freie Universität Berlin', 'DE', array['FU Berlin', 'Free University of Berlin']),
  ('de-tud', 'Technische Universität Dresden', 'DE', array['TU Dresden']),
  ('nl-tudelft', 'Delft University of Technology', 'NL', array['TU Delft', 'Delft']),
  ('nl-tue', 'Eindhoven University of Technology', 'NL', array['TU/e', 'TU Eindhoven']),
  ('nl-uva', 'Universiteit van Amsterdam', 'NL', array['UvA', 'University of Amsterdam']),
  ('nl-leiden', 'Universiteit Leiden', 'NL', array['Leiden University']),
  ('be-kuleuven', 'KU Leuven', 'BE', array['Leuven']),
  ('fr-sorbonne', 'Sorbonne Université', 'FR', array['Sorbonne', 'Sorbonne University']),
  ('fr-psl', 'Université PSL', 'FR', array['PSL', 'PSL University']),
  ('fr-polytechnique', 'École Polytechnique', 'FR', array['Polytechnique', 'l''X']),
  ('fr-parissaclay', 'Université Paris-Saclay', 'FR', array['Paris-Saclay']),
  ('it-polimi', 'Politecnico di Milano', 'IT', array['PoliMi', 'Polytechnic University of Milan']),
  ('it-polito', 'Politecnico di Torino', 'IT', array['PoliTo']),
  ('it-unibo', 'Università di Bologna', 'IT', array['University of Bologna', 'UNIBO']),
  ('it-sapienza', 'Sapienza Università di Roma', 'IT', array['Sapienza', 'Sapienza University of Rome']),
  ('es-ub', 'Universitat de Barcelona', 'ES', array['University of Barcelona']),
  ('es-upc', 'Universitat Politècnica de Catalunya', 'ES', array['UPC']),
  ('es-ucm', 'Universidad Complutense de Madrid', 'ES', array['Complutense', 'UCM']),
  ('pt-ulisboa', 'Universidade de Lisboa', 'PT', array['University of Lisbon']),
  ('at-univie', 'Universität Wien', 'AT', array['University of Vienna']),
  ('at-tuwien', 'Technische Universität Wien', 'AT', array['TU Wien']),
  ('se-kth', 'KTH Royal Institute of Technology', 'SE', array['KTH']),
  ('se-lund', 'Lund University', 'SE', array['Lund']),
  ('se-uppsala', 'Uppsala University', 'SE', array['Uppsala']),
  ('dk-ku', 'University of Copenhagen', 'DK', array['Københavns Universitet']),
  ('dk-dtu', 'Technical University of Denmark', 'DK', array['DTU']),
  ('fi-helsinki', 'University of Helsinki', 'FI', array['Helsingin yliopisto']),
  ('fi-aalto', 'Aalto University', 'FI', array['Aalto']),
  ('no-uio', 'University of Oslo', 'NO', array['UiO']),
  ('no-ntnu', 'Norwegian University of Science and Technology', 'NO', array['NTNU']),
  ('pl-uw', 'University of Warsaw', 'PL', array['Uniwersytet Warszawski']),
  ('cz-cuni', 'Charles University', 'CZ', array['Univerzita Karlova']),
  ('ru-msu', 'Lomonosov Moscow State University', 'RU', array['MSU', 'Moscow State University']),
  ('sg-nus', 'National University of Singapore', 'SG', array['NUS']),
  ('sg-ntu', 'Nanyang Technological University', 'SG', array['NTU', 'NTU Singapore']),
  ('jp-utokyo', 'University of Tokyo', 'JP', array['UTokyo', 'Tokyo University', 'Todai']),
  ('jp-kyoto', 'Kyoto University', 'JP', array['Kyodai']),
  ('jp-titech', 'Tokyo Institute of Technology', 'JP', array['Tokyo Tech']),
  ('kr-snu', 'Seoul National University', 'KR', array['SNU']),
  ('kr-kaist', 'Korea Advanced Institute of Science and Technology', 'KR', array['KAIST']),
  ('cn-tsinghua', 'Tsinghua University', 'CN', array['Tsinghua']),
  ('cn-pku', 'Peking University', 'CN', array['PKU', 'Beida']),
  ('cn-fudan', 'Fudan University', 'CN', array['Fudan']),
  ('cn-sjtu', 'Shanghai Jiao Tong University', 'CN', array['SJTU']),
  ('cn-zju', 'Zhejiang University', 'CN', array['ZJU']),
  ('hk-hku', 'University of Hong Kong', 'HK', array['HKU']),
  ('hk-hkust', 'Hong Kong University of Science and Technology', 'HK', array['HKUST']),
  ('in-iitb', 'Indian Institute of Technology Bombay', 'IN', array['IIT Bombay', 'IITB']),
  ('in-iitd', 'Indian Institute of Technology Delhi', 'IN', array['IIT Delhi', 'IITD']),
  ('il-technion', 'Technion – Israel Institute of Technology', 'IL', array['Technion']),
  ('sa-kaust', 'King Abdullah University of Science and Technology', 'SA', array['KAUST']),
  ('au-melbourne', 'University of Melbourne', 'AU', array['Melbourne Uni']),
  ('au-sydney', 'University of Sydney', 'AU', array['USyd']),
  ('au-anu', 'Australian National University', 'AU', array['ANU']),
  ('au-unsw', 'University of New South Wales', 'AU', array['UNSW']),
  ('au-monash', 'Monash University', 'AU', array['Monash']),
  ('nz-auckland', 'University of Auckland', 'NZ', array['Auckland Uni']),
  ('ca-toronto', 'University of Toronto', 'CA', array['UofT', 'U of T']),
  ('ca-waterloo', 'University of Waterloo', 'CA', array['UWaterloo', 'Waterloo']),
  ('ca-mcgill', 'McGill University', 'CA', array['McGill']),
  ('ca-ubc', 'University of British Columbia', 'CA', array['UBC']),
  ('br-usp', 'Universidade de São Paulo', 'BR', array['USP', 'University of Sao Paulo']),
  ('mx-unam', 'Universidad Nacional Autónoma de México', 'MX', array['UNAM']),
  ('ar-uba', 'Universidad de Buenos Aires', 'AR', array['UBA']),
  ('za-uct', 'University of Cape Town', 'ZA', array['UCT']),
  ('eg-cairo', 'Cairo University', 'EG', array['Cairo Uni'])
on conflict (id) do update
set name = excluded.name, country_code = excluded.country_code, aliases = excluded.aliases;

update private.university_catalog as c
set match_keys = coalesce((
  select array_agg(distinct k.key)
  from unnest(array[c.name] || c.aliases) as a(value)
  cross join lateral (select private.normalize_institution(a.value) as key) as k
  where k.key is not null
), '{}');

create index if not exists university_catalog_match_keys_idx
  on private.university_catalog using gin (match_keys);

-- Elle girilen adı katalogla birebir (normalleştirilmiş) eşleştirir; yoksa null.
create or replace function private.match_university(p_name text)
returns text
language sql
stable
set search_path = ''
as $$
  select c.id
  from private.university_catalog as c
  where private.normalize_institution(p_name) is not null
    and c.match_keys @> array[private.normalize_institution(p_name)]
  order by c.id
  limit 1;
$$;

revoke all on function private.match_university(text) from public, anon, authenticated;

-- 3) Bölüm kodları ve konu etiketleri ------------------------------------------------------------

create or replace function private.department_codes()
returns text[]
language sql
immutable
parallel safe
set search_path = ''
as $$
  select array[
    'computer_eng',
    'computer_science',
    'electrical_eng',
    'aerospace_eng',
    'mechanical_eng',
    'industrial_eng',
    'civil_eng',
    'software_eng',
    'chemical_eng',
    'mechatronics_eng',
    'biomedical_eng',
    'materials_eng',
    'ai_eng',
    'electronics_comm_eng',
    'energy_eng',
    'control_eng',
    'info_systems_eng',
    'environmental_eng',
    'food_eng',
    'geological_eng',
    'geophysical_eng',
    'geomatics_eng',
    'mining_eng',
    'petroleum_eng',
    'textile_eng',
    'naval_eng',
    'nuclear_eng',
    'physics_eng',
    'math_eng',
    'bioengineering',
    'engineering_sciences',
    'mathematics',
    'physics',
    'chemistry',
    'biology',
    'molecular_biology',
    'statistics',
    'economics',
    'econometrics',
    'business',
    'mis',
    'finance',
    'public_finance',
    'international_trade',
    'international_relations',
    'political_science',
    'psychology',
    'sociology',
    'philosophy',
    'history',
    'turkish_literature',
    'english_literature',
    'translation',
    'law',
    'medicine',
    'dentistry',
    'pharmacy',
    'nursing',
    'physiotherapy',
    'nutrition',
    'veterinary',
    'architecture',
    'interior_architecture',
    'urban_planning',
    'industrial_design',
    'graphic_design',
    'fine_arts',
    'music',
    'communication',
    'radio_tv',
    'public_relations',
    'tourism',
    'sports',
    'agriculture',
    'primary_teaching',
    'math_teaching',
    'science_teaching',
    'english_teaching',
    'preschool_teaching',
    'guidance',
    'ceit'
  ]::text[];
$$;

revoke all on function private.department_codes() from public, anon, authenticated;

create table if not exists private.topic_tags (
  id text primary key,
  name text not null,
  category text not null,
  aliases text[] not null default '{}',
  match_keys text[] not null default '{}'
);

comment on table private.topic_tags is
  'Lobi çalışma konusu etiketleri. Kaynak: src/lib/catalog/topicTags.js';

alter table private.topic_tags enable row level security;
revoke all on table private.topic_tags from public, anon, authenticated;

insert into private.topic_tags (id, name, category, aliases)
values
  ('mathematics', 'Matematik', 'Temel dersler', array['Math', 'Mat']),
  ('calculus_1', 'Calculus I', 'Temel dersler', array['Calculus 1', 'Kalkülüs 1', 'Analiz 1', 'MATH 119', 'Calc 1']),
  ('calculus_2', 'Calculus II', 'Temel dersler', array['Calculus 2', 'Kalkülüs 2', 'Analiz 2', 'MATH 120', 'Calc 2']),
  ('linear_algebra', 'Lineer Cebir', 'Temel dersler', array['Linear Algebra', 'Doğrusal Cebir']),
  ('differential_equations', 'Diferansiyel Denklemler', 'Temel dersler', array['Differential Equations', 'ODE', 'Diff Eq']),
  ('physics_1', 'Fizik I', 'Temel dersler', array['Fizik 1', 'Physics 1', 'Physics I']),
  ('physics_2', 'Fizik II', 'Temel dersler', array['Fizik 2', 'Physics 2', 'Physics II']),
  ('chemistry', 'Kimya', 'Temel dersler', array['Chemistry', 'General Chemistry']),
  ('statistics', 'İstatistik', 'Temel dersler', array['Statistics', 'Stat']),
  ('probability', 'Olasılık', 'Temel dersler', array['Probability', 'Olasılık ve İstatistik']),
  ('discrete_math', 'Ayrık Matematik', 'Temel dersler', array['Discrete Mathematics', 'Discrete Math', 'Kesikli Matematik']),
  ('dept_computer_eng', 'Bilgisayar Mühendisliği', 'Mühendislik bölümleri', array['CNG', 'CENG', 'CSE', 'CMPE', 'Computer Engineering']),
  ('dept_computer_science', 'Bilgisayar Bilimleri', 'Mühendislik bölümleri', array['CS', 'Computer Science']),
  ('dept_electrical_eng', 'Elektrik-Elektronik Mühendisliği', 'Mühendislik bölümleri', array['EEE', 'EE', 'Elektrik Elektronik', 'Electrical Engineering']),
  ('dept_aerospace_eng', 'Havacılık ve Uzay Mühendisliği', 'Mühendislik bölümleri', array['ASE', 'AE', 'Aerospace Engineering']),
  ('dept_mechanical_eng', 'Makine Mühendisliği', 'Mühendislik bölümleri', array['ME', 'Mechanical Engineering']),
  ('dept_industrial_eng', 'Endüstri Mühendisliği', 'Mühendislik bölümleri', array['IE', 'Industrial Engineering']),
  ('dept_civil_eng', 'İnşaat Mühendisliği', 'Mühendislik bölümleri', array['CE', 'Civil Engineering']),
  ('dept_software_eng', 'Yazılım Mühendisliği', 'Mühendislik bölümleri', array['SE', 'Software Engineering']),
  ('dept_chemical_eng', 'Kimya Mühendisliği', 'Mühendislik bölümleri', array['CHE', 'Chemical Engineering']),
  ('dept_mechatronics_eng', 'Mekatronik Mühendisliği', 'Mühendislik bölümleri', array['Mechatronics']),
  ('dept_biomedical_eng', 'Biyomedikal Mühendisliği', 'Mühendislik bölümleri', array['BME', 'Biomedical Engineering']),
  ('dept_ai_eng', 'Yapay Zekâ Mühendisliği', 'Mühendislik bölümleri', array['Yapay Zeka Mühendisliği', 'AI Engineering']),
  ('dept_materials_eng', 'Malzeme ve Metalurji Mühendisliği', 'Mühendislik bölümleri', array['METE', 'Metalurji', 'Materials Engineering']),
  ('programming', 'Programlama', 'Yazılım ve teknoloji', array['Programming', 'Kodlama', 'Coding']),
  ('python', 'Python', 'Yazılım ve teknoloji', array['Py']),
  ('c_lang', 'C', 'Yazılım ve teknoloji', array['C dili', 'C programlama']),
  ('cpp', 'C++', 'Yazılım ve teknoloji', array['CPP', 'C plus plus']),
  ('java', 'Java', 'Yazılım ve teknoloji', '{}'::text[]),
  ('javascript', 'JavaScript', 'Yazılım ve teknoloji', array['JS']),
  ('react', 'React', 'Yazılım ve teknoloji', array['React.js', 'ReactJS']),
  ('web_dev', 'Web Geliştirme', 'Yazılım ve teknoloji', array['Web Development', 'Frontend', 'Backend']),
  ('data_structures', 'Veri Yapıları', 'Yazılım ve teknoloji', array['Data Structures', 'DS']),
  ('algorithms', 'Algoritmalar', 'Yazılım ve teknoloji', array['Algorithms', 'Algoritma']),
  ('databases', 'Veritabanları', 'Yazılım ve teknoloji', array['Databases', 'Veritabanı', 'SQL', 'DB']),
  ('ai', 'Yapay Zekâ', 'Yazılım ve teknoloji', array['Yapay Zeka', 'AI', 'Artificial Intelligence']),
  ('machine_learning', 'Makine Öğrenmesi', 'Yazılım ve teknoloji', array['Machine Learning', 'ML']),
  ('cyber_security', 'Siber Güvenlik', 'Yazılım ve teknoloji', array['Cyber Security', 'Cybersecurity', 'Güvenlik']),
  ('data_science', 'Veri Bilimi', 'Yazılım ve teknoloji', array['Data Science', 'Veri Analizi']),
  ('circuit_analysis', 'Devre Analizi', 'Mühendislik dersleri', array['Circuit Analysis', 'Devre Teorisi']),
  ('electronics', 'Elektronik', 'Mühendislik dersleri', array['Electronics']),
  ('digital_logic', 'Dijital Mantık', 'Mühendislik dersleri', array['Digital Logic', 'Sayısal Tasarım', 'Lojik Devreler']),
  ('signals_systems', 'Sinyaller ve Sistemler', 'Mühendislik dersleri', array['Signals and Systems', 'İşaretler ve Sistemler']),
  ('control_systems', 'Kontrol Sistemleri', 'Mühendislik dersleri', array['Control Systems', 'Otomatik Kontrol']),
  ('thermodynamics', 'Termodinamik', 'Mühendislik dersleri', array['Thermodynamics', 'Thermo']),
  ('fluid_mechanics', 'Akışkanlar Mekaniği', 'Mühendislik dersleri', array['Fluid Mechanics']),
  ('statics', 'Statik', 'Mühendislik dersleri', array['Statics']),
  ('dynamics', 'Dinamik', 'Mühendislik dersleri', array['Dynamics']),
  ('strength_materials', 'Mukavemet', 'Mühendislik dersleri', array['Strength of Materials', 'Mechanics of Materials']),
  ('materials_science', 'Malzeme Bilimi', 'Mühendislik dersleri', array['Materials Science']),
  ('english', 'İngilizce', 'Genel çalışma', array['English', 'IELTS', 'TOEFL', 'YDS']),
  ('yks', 'YKS', 'Genel çalışma', array['Üniversite sınavı']),
  ('tyt', 'TYT', 'Genel çalışma', '{}'::text[]),
  ('ayt', 'AYT', 'Genel çalışma', '{}'::text[]),
  ('kpss', 'KPSS', 'Genel çalışma', '{}'::text[]),
  ('ales', 'ALES', 'Genel çalışma', '{}'::text[]),
  ('project_dev', 'Proje Geliştirme', 'Genel çalışma', array['Proje', 'Project']),
  ('exam_prep', 'Sınava Hazırlık', 'Genel çalışma', array['Sınav', 'Final', 'Vize', 'Midterm']),
  ('research', 'Araştırma', 'Genel çalışma', array['Research', 'Tez', 'Makale']),
  ('general_study', 'Genel Çalışma', 'Genel çalışma', array['Ders çalışma', 'Study'])
on conflict (id) do update
set name = excluded.name, category = excluded.category, aliases = excluded.aliases;

update private.topic_tags as t
set match_keys = coalesce((
  select array_agg(distinct k.key)
  from unnest(array[t.name] || t.aliases) as a(value)
  cross join lateral (select private.normalize_search(a.value) as key) as k
  where k.key is not null
), '{}');

-- 4) Profil ayrıntıları: katalog bağlantıları --------------------------------------------------

alter table private.profile_details
  add column if not exists university_id text references private.university_catalog (id) on delete set null,
  add column if not exists department_id text;

alter table private.profile_details drop constraint if exists profile_details_department_id;
alter table private.profile_details add constraint profile_details_department_id
  check (department_id is null or department_id = any (private.department_codes()));

-- Mevcut serbest metin üniversiteleri: katalogla birebir eşleşenler bağlanır (standart ad ve anahtar);
-- eşleşmeyenler olduğu gibi kalır. Hiçbir kayıt silinmez.
update private.profile_details as d
set university_id = m.id,
    university = c.name,
    university_key = 'cat:' || m.id
from (
  select pd.user_id, private.match_university(pd.university) as id
  from private.profile_details as pd
  where pd.university_id is null and pd.university is not null
) as m
join private.university_catalog as c on c.id = m.id
where d.user_id = m.user_id;

-- 20261130100000_profile_details.sql'deki profile_details_json ile AYNI; eğitim görünürse
-- 'department_id' (katalog bölümü) de eklenir.
create or replace function private.profile_details_json(p_viewer uuid, p_user_id uuid)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_relation text := private.friend_relation(p_viewer, p_user_id);
  v_row private.profile_details%rowtype;
  v_result jsonb := '{}'::jsonb;
  v_education boolean;
begin
  select * into v_row from private.profile_details where user_id = p_user_id;
  if not found then
    return v_result;
  end if;
  if v_relation <> 'self' and private.is_blocked_between(p_viewer, p_user_id) then
    return v_result;
  end if;

  if private.detail_visible(v_row.roles_visibility, v_relation) and cardinality(v_row.roles) > 0 then
    v_result := v_result || jsonb_build_object('roles', to_jsonb(v_row.roles));
  end if;

  v_education := private.detail_visible(v_row.education_visibility, v_relation);
  if v_education and v_row.education_level is not null then
    v_result := v_result || jsonb_build_object('education_level', v_row.education_level);
  end if;
  if v_education and v_row.department_id is not null then
    v_result := v_result || jsonb_build_object('department_id', v_row.department_id);
  end if;
  if v_education and v_row.department is not null then
    v_result := v_result || jsonb_build_object('department', v_row.department);
  end if;
  if v_education and private.detail_visible(v_row.grade_visibility, v_relation) and v_row.education_stage is not null then
    v_result := v_result || jsonb_build_object('education_stage', v_row.education_stage);
  end if;
  if private.detail_visible(v_row.school_visibility, v_relation) and v_row.university is not null then
    v_result := v_result || jsonb_build_object('university', v_row.university);
  end if;

  if private.detail_visible(v_row.work_visibility, v_relation) then
    if v_row.company is not null then
      v_result := v_result || jsonb_build_object('company', v_row.company);
    end if;
    if v_row.expertise is not null then
      v_result := v_result || jsonb_build_object('expertise', v_row.expertise);
    end if;
  end if;

  if private.detail_visible(v_row.languages_visibility, v_relation) and cardinality(v_row.languages) > 0 then
    v_result := v_result || jsonb_build_object('languages', to_jsonb(v_row.languages));
  end if;

  return v_result;
end;
$$;

revoke all on function private.profile_details_json(uuid, uuid) from public, anon, authenticated;

-- Önceki sürümle AYNI; 'university_id' ve 'department_id' eklendi.
create or replace function public.get_my_profile_details()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_row private.profile_details%rowtype;
begin
  select * into v_row from private.profile_details where user_id = v_uid;

  return jsonb_build_object(
    'roles', to_jsonb(coalesce(v_row.roles, '{}')),
    'roles_visibility', coalesce(v_row.roles_visibility, 'only_me'),
    'education_level', v_row.education_level,
    'education_stage', v_row.education_stage,
    'department_id', v_row.department_id,
    'department', v_row.department,
    'education_visibility', coalesce(v_row.education_visibility, 'only_me'),
    'university_id', v_row.university_id,
    'university', v_row.university,
    'school_visibility', coalesce(v_row.school_visibility, 'only_me'),
    'grade_visibility', coalesce(v_row.grade_visibility, 'only_me'),
    'company', v_row.company,
    'expertise', v_row.expertise,
    'work_visibility', coalesce(v_row.work_visibility, 'only_me'),
    'languages', to_jsonb(coalesce(v_row.languages, '{}')),
    'languages_visibility', coalesce(v_row.languages_visibility, 'only_me')
  );
end;
$$;

-- Önceki sürümle AYNI kurallar; ek olarak:
-- * university_id verilirse katalogda olmalı (yoksa 'university_invalid'); ad katalogdan alınır.
-- * university_id yoksa ve elle girilen ad kataloğa birebir eşleşiyorsa katalog kaydına bağlanır.
-- * department_id verilirse kod listesinde olmalı (yoksa 'department_invalid'); serbest bölüm metni boşaltılır.
create or replace function public.update_my_profile_details(p_details jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_roles text[];
  v_languages text[];
  v_level text := nullif(btrim(coalesce(p_details ->> 'education_level', '')), '');
  v_stage text := nullif(btrim(coalesce(p_details ->> 'education_stage', '')), '');
  v_department text := nullif(private.clean_single_line(p_details ->> 'department'), '');
  v_department_id text := nullif(btrim(coalesce(p_details ->> 'department_id', '')), '');
  v_university text := nullif(private.clean_single_line(p_details ->> 'university'), '');
  v_university_id text := nullif(btrim(coalesce(p_details ->> 'university_id', '')), '');
  v_university_key text;
  v_company text := nullif(private.clean_single_line(p_details ->> 'company'), '');
  v_expertise text := nullif(private.clean_single_line(p_details ->> 'expertise'), '');
  v_roles_vis text := coalesce(p_details ->> 'roles_visibility', 'only_me');
  v_education_vis text := coalesce(p_details ->> 'education_visibility', 'only_me');
  v_school_vis text := coalesce(p_details ->> 'school_visibility', 'only_me');
  v_grade_vis text := coalesce(p_details ->> 'grade_visibility', 'only_me');
  v_work_vis text := coalesce(p_details ->> 'work_visibility', 'only_me');
  v_languages_vis text := coalesce(p_details ->> 'languages_visibility', 'only_me');
begin
  if p_details is null or jsonb_typeof(p_details) <> 'object' then
    raise exception using errcode = 'P0001', message = 'profile_details_invalid';
  end if;

  if jsonb_typeof(coalesce(p_details -> 'roles', '[]'::jsonb)) <> 'array'
    or jsonb_typeof(coalesce(p_details -> 'languages', '[]'::jsonb)) <> 'array' then
    raise exception using errcode = 'P0001', message = 'profile_details_invalid';
  end if;

  select coalesce(array_agg(distinct value), '{}') into v_roles
  from jsonb_array_elements_text(coalesce(p_details -> 'roles', '[]'::jsonb));
  select coalesce(array_agg(distinct value), '{}') into v_languages
  from jsonb_array_elements_text(coalesce(p_details -> 'languages', '[]'::jsonb));

  if cardinality(v_roles) > 3 then
    raise exception using errcode = 'P0001', message = 'too_many_roles';
  end if;
  if not (v_roles <@ private.role_codes()) then
    raise exception using errcode = 'P0001', message = 'roles_invalid';
  end if;
  if cardinality(v_languages) > 10 or not (v_languages <@ private.language_codes()) then
    raise exception using errcode = 'P0001', message = 'languages_invalid';
  end if;
  if v_level is not null and not (v_level = any (private.education_level_codes())) then
    raise exception using errcode = 'P0001', message = 'education_invalid';
  end if;
  if v_stage is not null and not (v_stage = any (private.education_stage_codes(v_level))) then
    v_stage := null;
  end if;
  if not (array[v_roles_vis, v_education_vis, v_school_vis, v_grade_vis, v_work_vis, v_languages_vis]
          <@ private.visibility_codes()) then
    raise exception using errcode = 'P0001', message = 'visibility_invalid';
  end if;

  -- Katalog bölümü seçildiyse serbest metin kullanılmaz.
  if v_department_id is not null then
    if not (v_department_id = any (private.department_codes())) then
      raise exception using errcode = 'P0001', message = 'department_invalid';
    end if;
    v_department := null;
  end if;

  -- Üniversite: katalog kaydı → standart ad; elle girilen ad → birebir eşleşirse katalog kaydı.
  if v_university_id is not null then
    select c.name into v_university from private.university_catalog as c where c.id = v_university_id;
    if not found then
      raise exception using errcode = 'P0001', message = 'university_invalid';
    end if;
  elsif v_university is not null then
    v_university_id := private.match_university(v_university);
    if v_university_id is not null then
      select c.name into v_university from private.university_catalog as c where c.id = v_university_id;
    end if;
  end if;

  if (v_university is not null and char_length(v_university) not between 2 and 80)
    or (v_company is not null and char_length(v_company) not between 2 and 80)
    or (v_department is not null and char_length(v_department) not between 2 and 80)
    or (v_expertise is not null and char_length(v_expertise) not between 2 and 80) then
    raise exception using errcode = 'P0001', message = 'profile_text_invalid';
  end if;

  v_university_key := case
    when v_university_id is not null then 'cat:' || v_university_id
    else private.normalize_institution(v_university)
  end;

  if private.is_protected_education_level(v_level) then
    if v_school_vis = 'everyone' then v_school_vis := 'friends'; end if;
    if v_grade_vis = 'everyone' then v_grade_vis := 'friends'; end if;
  end if;

  insert into private.profile_details as d (
    user_id, roles, roles_visibility, education_level, education_stage, department, department_id,
    education_visibility, university, university_id, university_key, school_visibility, grade_visibility,
    company, company_key, expertise, work_visibility, languages, languages_visibility, updated_at
  )
  values (
    v_uid, v_roles, v_roles_vis, v_level, v_stage, v_department, v_department_id,
    v_education_vis, v_university, v_university_id, v_university_key, v_school_vis, v_grade_vis,
    v_company, private.normalize_institution(v_company), v_expertise, v_work_vis, v_languages,
    v_languages_vis, now()
  )
  on conflict (user_id) do update
  set roles = excluded.roles,
      roles_visibility = excluded.roles_visibility,
      education_level = excluded.education_level,
      education_stage = excluded.education_stage,
      department = excluded.department,
      department_id = excluded.department_id,
      education_visibility = excluded.education_visibility,
      university = excluded.university,
      university_id = excluded.university_id,
      university_key = excluded.university_key,
      school_visibility = excluded.school_visibility,
      grade_visibility = excluded.grade_visibility,
      company = excluded.company,
      company_key = excluded.company_key,
      expertise = excluded.expertise,
      work_visibility = excluded.work_visibility,
      languages = excluded.languages,
      languages_visibility = excluded.languages_visibility,
      updated_at = excluded.updated_at;

  return public.get_my_profile_details();
end;
$$;

-- 5) Lobi konu etiketleri ---------------------------------------------------------------------

alter table public.rooms add column if not exists topic_tags text[] not null default '{}';

-- Etiket kodları create_room içinde private.topic_tags tablosuna karşı doğrulanır (lobiye yalnızca
-- RPC yazar); tablo kısıtı yalnızca sayıyı sınırlar.
alter table public.rooms drop constraint if exists rooms_topic_tags_count;
alter table public.rooms add constraint rooms_topic_tags_count check (cardinality(topic_tags) <= 3);

comment on column public.rooms.topic_tags is
  'Lobinin çalışma konusu etiketleri (en fazla 3; private.topic_tags anahtarları). Eski lobilerde boş.';

-- 20261130100100_global_lobby_search.sql'deki room_json ile AYNI; 'topic_tags' eklendi.
create or replace function private.room_json(p_room_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', r.id,
    'name', r.name,
    'topic', r.topic,
    'topic_tags', to_jsonb(r.topic_tags),
    'description', r.description,
    'capacity', r.capacity,
    'visibility', r.visibility,
    'language', r.language,
    'created_by', r.created_by,
    'owner_display_name', p.display_name,
    'owner_username', p.username
  )
  from public.rooms as r
  join public.profiles as p on p.id = r.created_by
  where r.id = p_room_id;
$$;

revoke all on function private.room_json(uuid) from public, anon, authenticated;

-- create_room'un etiket parametreli sürümü. Gövde 6 parametreli sürümle AYNI (kilit kalıbı:
-- kullanıcı kilidi → kendi zaman aşımı kontrolü → işlem); ek olarak etiketler doğrulanıp kaydedilir.
-- Eski 5 ve 6 parametreli sürümler uyumluluk için durur (etiketsiz lobi).
create or replace function public.create_room(
  p_name text,
  p_topic text,
  p_description text,
  p_capacity integer,
  p_visibility text,
  p_language text,
  p_topic_tags text[]
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_room_id uuid;
  v_code text;
  v_language text := nullif(lower(btrim(coalesce(p_language, ''))), '');
  v_tags text[];
begin
  perform private.lock_user(v_uid);
  perform private.expire_user_if_stale(v_uid, true);

  if exists (select 1 from public.room_members where user_id = v_uid and left_at is null) then
    raise exception using errcode = 'P0001', message = 'already_in_room';
  end if;

  -- Tekrarlar atılır, seçim sırası korunur.
  select coalesce(array_agg(t.tag order by t.first_ord), '{}') into v_tags
  from (
    select u.tag, min(u.ord) as first_ord
    from unnest(coalesce(p_topic_tags, '{}'::text[])) with ordinality as u(tag, ord)
    where nullif(btrim(u.tag), '') is not null
    group by u.tag
  ) as t;

  if p_visibility is null or p_visibility not in ('public', 'private')
    or p_capacity is null or p_capacity < 2 or p_capacity > 20
    or (v_language is not null and not (v_language = any (private.language_codes())))
    or cardinality(v_tags) > 3
    or exists (select 1 from unnest(v_tags) as u(tag) where not exists (
      select 1 from private.topic_tags as tt where tt.id = u.tag)) then
    raise exception using errcode = 'P0001', message = 'invalid_input';
  end if;

  insert into public.rooms (name, topic, description, capacity, visibility, language, topic_tags, created_by)
  values (
    btrim(p_name),
    btrim(p_topic),
    nullif(btrim(coalesce(p_description, '')), ''),
    p_capacity,
    p_visibility,
    v_language,
    v_tags,
    v_uid
  )
  returning id into v_room_id;

  if p_visibility = 'private' then
    v_code := private.new_invite_code();
    insert into private.room_invites (room_id, code) values (v_room_id, v_code);
  end if;

  insert into public.room_members (room_id, user_id, role)
  values (v_room_id, v_uid, 'owner');

  perform private.touch_heartbeat(v_uid);

  return jsonb_build_object('room_id', v_room_id, 'invite_code', v_code);
end;
$$;

-- 6) Global arama (önceki sürümle AYNI gizlilik ve küçük grup kuralları) ------------------------
--
-- Değişenler:
-- * p_filters.topic_tag → lobinin etiketlerinden biri eşleşirse.
-- * p_filters.university → 'cat:<anahtar>' (katalog) veya elle girilen ad (katalogla eşleşirse
--   katalog anahtarına çevrilir, aksi hâlde normalleştirilmiş ad).
-- * Ana arama: lobi adı, konu metni, konu etiketleri ve alternatif adları (ör. "CNG", "EEE",
--   "calculus"), GÖSTERİLEN üniversite/şirket adları ve katalogdaki üniversite kısaltmaları (ODTÜ/METU).
-- * Yanıt: lobilerde 'topic_tags'; seçeneklerde 'topic_tag'.
create or replace function public.search_public_rooms(p_search text default null, p_filters jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_uid();
  v_filters jsonb := coalesce(p_filters, '{}'::jsonb);
  v_search text := nullif(btrim(left(coalesce(p_search, ''), 60)), '');
  v_pattern text;
  v_search_key text;
  v_search_norm text;
  v_search_tags text[] := '{}';
  v_search_universities text[] := '{}';
  v_language text;
  v_country text;
  v_university text;
  v_university_raw text;
  v_company text;
  v_role text;
  v_level text;
  v_stage text;
  v_topic text;
  v_topic_tag text;
  v_min_free integer;
  v_result jsonb;
begin
  if jsonb_typeof(v_filters) <> 'object' then
    raise exception using errcode = 'P0001', message = 'invalid_input';
  end if;

  v_language := nullif(lower(btrim(left(coalesce(v_filters ->> 'language', ''), 20))), '');
  v_country := nullif(upper(btrim(left(coalesce(v_filters ->> 'country', ''), 2))), '');
  v_university_raw := nullif(btrim(left(coalesce(v_filters ->> 'university', ''), 80)), '');
  if v_university_raw like 'cat:%' then
    v_university := v_university_raw;
  elsif v_university_raw is not null then
    v_university := coalesce('cat:' || private.match_university(v_university_raw),
                             private.normalize_institution(v_university_raw));
  end if;
  v_company := private.normalize_institution(left(v_filters ->> 'company', 80));
  v_role := nullif(btrim(left(coalesce(v_filters ->> 'role', ''), 30)), '');
  v_level := nullif(btrim(left(coalesce(v_filters ->> 'education_level', ''), 30)), '');
  v_stage := nullif(btrim(left(coalesce(v_filters ->> 'education_stage', ''), 60)), '');
  v_topic := nullif(btrim(left(coalesce(v_filters ->> 'topic', ''), 60)), '');
  v_topic_tag := nullif(btrim(left(coalesce(v_filters ->> 'topic_tag', ''), 60)), '');
  if coalesce(v_filters ->> 'min_free', '') ~ '^[0-9]{1,2}$' then
    v_min_free := least(greatest((v_filters ->> 'min_free')::integer, 1), 20);
  end if;

  if v_search is not null then
    v_pattern := '%' || replace(replace(replace(v_search, '\', '\\'), '%', '\%'), '_', '\_') || '%';
    v_search_key := private.normalize_institution(v_search);
    v_search_norm := private.normalize_search(v_search);
    -- Alternatif adlarla eşleşen konu etiketleri ve katalog üniversiteleri (kataloglar küçüktür).
    select coalesce(array_agg(t.id), '{}') into v_search_tags
    from private.topic_tags as t
    where private.terms_match(t.match_keys, v_search_norm);
    select coalesce(array_agg('cat:' || c.id), '{}') into v_search_universities
    from private.university_catalog as c
    where private.terms_match(c.match_keys, v_search_key);
  end if;
  if v_topic is not null then
    v_topic := '%' || replace(replace(replace(v_topic, '\', '\\'), '%', '\%'), '_', '\_') || '%';
  end if;

  -- Kopmuş kullanıcı temizliği burada YAPILMAZ: pg_cron dakikada bir yapar
  -- (private.cleanup_stale_all). Arama salt okunurdur; üye sayıları en fazla ~1 dk gecikmeli olabilir.

  with open_rooms as (
    select r.id, r.name, r.topic, r.topic_tags, r.description, r.capacity, r.language, r.created_at,
      r.created_by,
      (select count(*)::integer from public.room_members as rm
        where rm.room_id = r.id and rm.left_at is null) as member_count
    from public.rooms as r
    where r.visibility = 'public'
      and r.closed_at is null
    order by r.created_at desc
    limit 200
  ),
  members as (
    select m.room_id, m.user_id, p.country_code, d.roles, d.roles_visibility,
      d.education_level, d.education_stage, d.education_visibility, d.grade_visibility,
      d.university, d.university_key, d.school_visibility,
      d.company, d.company_key, d.work_visibility
    from open_rooms as o
    join public.room_members as m on m.room_id = o.id and m.left_at is null
    join public.profiles as p on p.id = m.user_id
    left join private.profile_details as d on d.user_id = m.user_id
    where not exists (
      select 1 from public.user_blocks as b
      where (b.blocker_id = v_uid and b.blocked_id = m.user_id)
         or (b.blocker_id = m.user_id and b.blocked_id = v_uid)
    )
  ),
  facts as (
    select room_id, user_id, 'country'::text as dim, country_code as key, country_code as label
    from members where country_code is not null
    union all
    select mb.room_id, mb.user_id, 'role', rc.code, rc.code
    from members as mb cross join lateral unnest(mb.roles) as rc(code)
    where mb.roles_visibility = 'everyone'
    union all
    select room_id, user_id, 'education_level', education_level, education_level
    from members where education_visibility = 'everyone' and education_level is not null
    union all
    select room_id, user_id, 'education_stage', education_level || ':' || education_stage,
      education_level || ':' || education_stage
    from members
    where education_visibility = 'everyone' and grade_visibility = 'everyone'
      and education_stage is not null
      and not private.is_protected_education_level(education_level)
    union all
    select room_id, user_id, 'university', university_key, university
    from members
    where school_visibility = 'everyone' and university_key is not null
      and not private.is_protected_education_level(education_level)
    union all
    select room_id, user_id, 'company', company_key, company
    from members where work_visibility = 'everyone' and company_key is not null
  ),
  buckets as (
    select f.room_id, f.dim, f.key,
      mode() within group (order by f.label) as label,
      count(distinct f.user_id)::integer as n
    from facts as f
    group by f.room_id, f.dim, f.key
  ),
  -- Küçük grup kuralı uygulanmış, gösterilebilir dağılımlar. Dağılım kartları, metin araması,
  -- filtreler ve filtre seçenekleri (facets) YALNIZCA bu kümeyi kullanır.
  -- Üniversite, şirket ve sınıf: lobide en az 3 aktif üye VE o değerde en az 2 kişi.
  visible as (
    select b.*
    from buckets as b
    join open_rooms as o on o.id = b.room_id
    where b.dim in ('country', 'role', 'education_level')
       or (b.dim in ('university', 'company', 'education_stage') and o.member_count >= 3 and b.n >= 2)
  ),
  matched as (
    select o.*
    from open_rooms as o
    where (v_language is null
           or (v_language = 'unspecified' and o.language is null)
           or o.language = v_language)
      and (v_topic is null or o.topic ilike v_topic)
      and (v_topic_tag is null or v_topic_tag = any (o.topic_tags))
      and (v_min_free is null or o.capacity - o.member_count >= v_min_free)
      and (v_pattern is null
           or o.name ilike v_pattern
           or o.topic ilike v_pattern
           or o.topic_tags && v_search_tags
           or exists (
             select 1 from visible as v
             where v.room_id = o.id and v.dim in ('university', 'company')
               and (v.label ilike v_pattern
                    or (v_search_key is not null and v.key like '%' || v_search_key || '%')
                    or v.key = any (v_search_universities))
           ))
      and (v_country is null or exists (
             select 1 from visible as v where v.room_id = o.id and v.dim = 'country' and v.key = v_country))
      and (v_university is null or exists (
             select 1 from visible as v where v.room_id = o.id and v.dim = 'university' and v.key = v_university))
      and (v_company is null or exists (
             select 1 from visible as v where v.room_id = o.id and v.dim = 'company' and v.key = v_company))
      and (v_role is null or exists (
             select 1 from visible as v where v.room_id = o.id and v.dim = 'role' and v.key = v_role))
      and (v_level is null or exists (
             select 1 from visible as v where v.room_id = o.id and v.dim = 'education_level' and v.key = v_level))
      and (v_stage is null or exists (
             select 1 from visible as v where v.room_id = o.id and v.dim = 'education_stage' and v.key = v_stage))
  ),
  page as (
    select * from matched
    order by member_count desc, created_at desc
    limit 50
  ),
  room_distributions as (
    select dist.room_id, jsonb_object_agg(dist.dim, dist.items) as distributions
    from (
      select v.room_id, v.dim,
        jsonb_agg(jsonb_build_object('key', v.key, 'label', v.label, 'count', v.n)
                  order by v.n desc, v.label) as items
      from visible as v
      where v.room_id in (select id from page)
      group by v.room_id, v.dim
    ) as dist
    group by dist.room_id
  ),
  facet_values as (
    select v.dim, v.key, mode() within group (order by v.label) as label, count(distinct v.room_id)::integer as rooms
    from visible as v
    group by v.dim, v.key
    union all
    select 'language', coalesce(o.language, 'unspecified'), coalesce(o.language, 'unspecified'), count(*)::integer
    from open_rooms as o
    group by coalesce(o.language, 'unspecified')
    union all
    select 'topic', lower(o.topic), mode() within group (order by o.topic), count(*)::integer
    from open_rooms as o
    group by lower(o.topic)
    union all
    select 'topic_tag', tg.tag, tg.tag, count(distinct o.id)::integer
    from open_rooms as o cross join lateral unnest(o.topic_tags) as tg(tag)
    group by tg.tag
  ),
  facets as (
    select ranked.dim,
      jsonb_agg(jsonb_build_object('key', ranked.key, 'label', ranked.label, 'rooms', ranked.rooms)
                order by ranked.rooms desc, ranked.label) as items
    from (
      select fv.*, row_number() over (partition by fv.dim order by fv.rooms desc, fv.label) as rank_no
      from facet_values as fv
    ) as ranked
    where ranked.rank_no <= 100
    group by ranked.dim
  )
  select jsonb_build_object(
    'total', (select count(*)::integer from matched),
    'rooms', coalesce((
      select jsonb_agg(jsonb_build_object(
          'id', pg.id,
          'name', pg.name,
          'topic', pg.topic,
          'topic_tags', to_jsonb(pg.topic_tags),
          'description', pg.description,
          'capacity', pg.capacity,
          'member_count', pg.member_count,
          'language', pg.language,
          'owner_display_name', pr.display_name,
          'created_at', pg.created_at,
          'distributions', coalesce(rd.distributions, '{}'::jsonb)
        ) order by pg.member_count desc, pg.created_at desc)
      from page as pg
      join public.profiles as pr on pr.id = pg.created_by
      left join room_distributions as rd on rd.room_id = pg.id
    ), '[]'::jsonb),
    'facets', coalesce((select jsonb_object_agg(f.dim, f.items) from facets as f), '{}'::jsonb)
  )
  into v_result;

  return v_result;
end;
$$;

-- 7) İzinler ------------------------------------------------------------------------------------

revoke all on function public.get_my_profile_details() from public, anon;
revoke all on function public.update_my_profile_details(jsonb) from public, anon;
revoke all on function public.create_room(text, text, text, integer, text, text, text[]) from public, anon;
revoke all on function public.search_public_rooms(text, jsonb) from public, anon;
grant execute on function public.get_my_profile_details() to authenticated;
grant execute on function public.update_my_profile_details(jsonb) to authenticated;
grant execute on function public.create_room(text, text, text, integer, text, text, text[]) to authenticated;
grant execute on function public.search_public_rooms(text, jsonb) to authenticated;

notify pgrst, 'reload schema';
