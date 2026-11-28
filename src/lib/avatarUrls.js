import { supabase } from './supabaseClient'

// Profil fotoğrafları özel bucket'ta tutulur; görüntülemek için imzalı (signed) URL gerekir.
// * URL'ler bellekte önbelleğe alınır ve süreleri dolana kadar yeniden kullanılır;
//   her render'da yeni URL üretilmez veya dosya yeniden indirilmez.
// * Aynı anda istenen dosya yolları tek bir createSignedUrls isteğinde toplanır.
// * Süre yönetimi: geçerlilik, isteğin GÖNDERİLDİĞİ andan hesaplanır (sunucunun verdiği süreden
//   kısa kalır, hiçbir zaman uzun değil). Süresi dolmuş URL önbellekten silinir ve kullanılmaz.
//   Süresi 5 dk içinde dolacak URL, bir bileşen o fotoğrafı yeniden istediğinde arka planda
//   yenilenir; yenisi gelene kadar eskisi (hâlâ geçerli) gösterilir. Ekranda zaten yüklenmiş
//   bir <img> için URL'nin süresinin dolması sorun değildir; görüntü yeniden indirilmez.
// * Dosya adları her yüklemede değiştiği için URL'ler değişmeyen içerik gösterir.

export const AVATAR_BUCKET = 'avatars'
const URL_LIFETIME_SECONDS = 60 * 60
// Süresi bu kadar içinde dolacak URL yenilenir.
const REFRESH_MARGIN_MS = 5 * 60 * 1000
// Başarısız istek bu süre boyunca tekrarlanmaz.
const RETRY_AFTER_MS = 60 * 1000

const cache = new Map() // yol → { url, expiresAt } | { failedAt }
const queued = new Set()
const listeners = new Set()
let flushTimer = null

function notify() {
  listeners.forEach((listener) => listener())
}

function isFresh(entry) {
  return Boolean(entry?.url) && entry.expiresAt - Date.now() > REFRESH_MARGIN_MS
}

async function flush() {
  flushTimer = null
  const paths = [...queued]
  queued.clear()
  if (!paths.length || !supabase) return

  // İstek gönderilmeden önce hesaplanır: ağ gecikmesi geçerlilik süresini uzatmaz.
  const expiresAt = Date.now() + URL_LIFETIME_SECONDS * 1000
  const { data, error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .createSignedUrls(paths, URL_LIFETIME_SECONDS)

  // Süresi dolmuş ve tekrar istenmemiş eski kayıtlar atılır (ör. değiştirilen fotoğrafların URL'leri);
  // önbellek uzun oturumlarda büyümez.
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
export function requestAvatarUrl(path) {
  if (!path) return
  const entry = cache.get(path)
  if (isFresh(entry)) return

  // Süresi dolmuş URL hemen bırakılır; arayüz yenisi gelene kadar hazır avatar/baş harf gösterir.
  if (entry?.url && entry.expiresAt <= Date.now()) {
    cache.set(path, { failedAt: entry.failedAt })
    notify()
  }

  if (entry?.failedAt && Date.now() - entry.failedAt < RETRY_AFTER_MS) return
  queued.add(path)
  if (!flushTimer) flushTimer = setTimeout(flush, 0)
}

export function getAvatarUrl(path) {
  const entry = cache.get(path)
  return entry?.url ?? null
}

export function subscribeAvatarUrls(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Çıkışta / kullanıcı değişince: imzalı URL'ler ve bekleyen istekler temizlenir.
export function clearAvatarUrls() {
  cache.clear()
  queued.clear()
  clearTimeout(flushTimer)
  flushTimer = null
}

// Dosya silindiğinde önbellekten çıkarılır.
export function forgetAvatarUrl(path) {
  if (cache.delete(path)) notify()
}
