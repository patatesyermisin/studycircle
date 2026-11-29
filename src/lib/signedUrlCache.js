import { supabase } from './supabaseClient'

// Özel bucket'lardaki dosyalar için imzalı (signed) URL önbelleği. Profil fotoğrafları ve sohbet
// fotoğrafları aynı mekanizmayı farklı sürelerle kullanır.
// * URL'ler bellekte önbelleğe alınır ve süreleri dolana kadar yeniden kullanılır;
//   her render'da yeni URL üretilmez veya dosya yeniden indirilmez.
// * Aynı anda istenen dosya yolları tek bir createSignedUrls isteğinde toplanır (en fazla 100 yol).
// * Süre yönetimi: geçerlilik, isteğin GÖNDERİLDİĞİ andan hesaplanır (sunucunun verdiği süreden
//   kısa kalır, hiçbir zaman uzun değil). Süresi dolmuş URL önbellekten silinir ve kullanılmaz.
//   Süresi yenileme payı içinde dolacak URL, bir bileşen dosyayı yeniden istediğinde arka planda
//   yenilenir; yenisi gelene kadar eskisi (hâlâ geçerli) gösterilir. Ekranda zaten yüklenmiş
//   bir <img> için URL'nin süresinin dolması sorun değildir; görüntü yeniden indirilmez.
// * İmzalı URL, süresi boyunca bağlantıya sahip olan herkes tarafından kullanılabilir; bu yüzden
//   URL'ler yalnızca bellekte tutulur, kaydedilmez ve Realtime ile yayınlanmaz.
// * Dosya adları her yüklemede değiştiği için URL'ler değişmeyen içerik gösterir.
const MAX_PATHS_PER_REQUEST = 100
// Başarısız istek bu süre boyunca tekrarlanmaz.
const RETRY_AFTER_MS = 60 * 1000

export function createSignedUrlCache({ bucket, lifetimeSeconds, refreshMarginMs }) {
  const cache = new Map() // yol → { url, expiresAt } | { failedAt }
  const queued = new Set()
  const listeners = new Set()
  let flushTimer = null

  function notify() {
    listeners.forEach((listener) => listener())
  }

  function isFresh(entry) {
    return Boolean(entry?.url) && entry.expiresAt - Date.now() > refreshMarginMs
  }

  async function flush() {
    flushTimer = null
    const paths = [...queued].slice(0, MAX_PATHS_PER_REQUEST)
    paths.forEach((path) => queued.delete(path))
    if (queued.size) flushTimer = setTimeout(flush, 0)
    if (!paths.length || !supabase) return

    // İstek gönderilmeden önce hesaplanır: ağ gecikmesi geçerlilik süresini uzatmaz.
    const expiresAt = Date.now() + lifetimeSeconds * 1000
    const { data, error } = await supabase.storage.from(bucket).createSignedUrls(paths, lifetimeSeconds)

    // Süresi dolmuş ve tekrar istenmemiş eski kayıtlar atılır; önbellek uzun oturumlarda büyümez.
    const now = Date.now()
    cache.forEach((entry, key) => {
      if (entry.url && entry.expiresAt <= now) cache.delete(key)
    })

    const byPath = new Map((data ?? []).map((item) => [item.path, item]))
    for (const path of paths) {
      const item = byPath.get(path)
      if (!error && item?.signedUrl && !item.error) {
        cache.set(path, { url: item.signedUrl, expiresAt })
      } else {
        // Yenileme başarısızsa, hâlâ geçerli olan eski URL korunur.
        const previous = cache.get(path)
        if (previous?.url && previous.expiresAt > Date.now()) cache.set(path, { ...previous, failedAt: Date.now() })
        else cache.set(path, { failedAt: Date.now() })
      }
    }
    notify()
  }

  // Önbellekte yoksa, süresi dolmuşsa veya dolmak üzereyse URL'yi ister (toplu).
  function request(path) {
    if (!path) return
    const entry = cache.get(path)
    if (isFresh(entry)) return

    // Süresi dolmuş URL hemen bırakılır; arayüz yenisi gelene kadar yer tutucu gösterir.
    if (entry?.url && entry.expiresAt <= Date.now()) {
      cache.set(path, { failedAt: entry.failedAt })
      notify()
    }

    if (entry?.failedAt && Date.now() - entry.failedAt < RETRY_AFTER_MS) return
    queued.add(path)
    if (!flushTimer) flushTimer = setTimeout(flush, 0)
  }

  function get(path) {
    return cache.get(path)?.url ?? null
  }

  // Yükleme denendi ve başarısız oldu mu (ve henüz geçerli URL yok mu)?
  function hasFailed(path) {
    const entry = cache.get(path)
    return Boolean(entry?.failedAt) && !entry?.url
  }

  function subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  function clear() {
    cache.clear()
    queued.clear()
    clearTimeout(flushTimer)
    flushTimer = null
  }

  function forget(path) {
    if (cache.delete(path)) notify()
  }

  return { request, get, hasFailed, subscribe, clear, forget }
}
