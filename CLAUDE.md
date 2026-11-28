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
- **Backend:** Henüz yok. Supabase ve Vercel planlanıyor ancak kurulmadı.
- **Yönlendirme (routing):** Henüz yok; router kütüphanesi seçilmedi.

### Klasör Yapısı

```
studycircle/
├── index.html          → HTML girişi (lang="tr", başlık "StudyCircle")
├── public/             → Statik dosyalar (şu an boş)
├── src/
│   ├── main.jsx        → React giriş noktası (StrictMode)
│   ├── App.jsx         → Kök bileşen (şu an geçici karşılama ekranı)
│   ├── App.css         → App bileşeninin stilleri
│   ├── index.css       → Global stiller ve renk değişkenleri
│   ├── assets/         → (boş)
│   ├── components/     → (boş)
│   ├── features/       → (boş)
│   ├── hooks/          → (boş)
│   ├── lib/            → (boş)
│   ├── pages/          → (boş)
│   └── styles/         → (boş)
├── eslint.config.js
├── vite.config.js
└── package.json
```

> Not: `src/` altındaki boş klasörlerin hangi kod için kullanılacağı henüz yazılı olarak kararlaştırılmadı. İlk kullanımda amacı belirlenip burada belgelenmeli. Git boş klasörleri takip etmediği için bu klasörler henüz GitHub'da bulunmuyor.

## Kodlama Kuralları

Mevcut koddan çıkarılan kurallar:

- Fonksiyon bileşenleri kullanılır, `export default` ile dışa aktarılır (`App.jsx` örneği).
- Bileşen dosyaları `.jsx` uzantılıdır, bileşen adları PascalCase'dir.
- Her bileşenin stili kendi CSS dosyasında tutulur ve bileşen içinde import edilir (`App.jsx` → `App.css`).
- CSS sınıf adları kebab-case ve bileşen ön ekli yazılır (ör. `.welcome`, `.welcome-title`).
- Renkler ve yazı tipleri `src/index.css` içindeki CSS değişkenleriyle (`--color-*`, `--font-*`) kullanılır; bileşen CSS'ine sabit renk kodu yazılmaz.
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
- `.env` dosyaları git'e eklenmez (`.gitignore` ile korunuyor); gizli anahtarlar koda yazılmaz.
