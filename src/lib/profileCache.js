import { supabase } from './supabaseClient'

// Lobi katılımcıları ve sohbet mesajları için profil görünümü (avatar, fotoğraf, ad).
// * Mevcut lobi/sohbet RPC'leri değiştirilmeden, gereken kullanıcı kimlikleri toplu tek sorguyla
//   profiles tablosundan okunur (tablo giriş yapmış kullanıcılara açıktır; e-posta içermez).
// * Aynı anda istenen kimlikler tek istekte toplanır (en fazla 100 kimlik/sorgu).
// * Otomatik yenileme: ekranda gösterilen (retainProfile ile tutulan) kimlikler için TEK bir global
//   zamanlayıcı çalışır. Yalnızca sekme görünürken ve en az bir kimlik ekrandayken; 60 sn'de bir
//   bakar, 2 dk'dan eski kayıtları tek toplu sorguyla yeniler. Sekmeye dönülünce hemen bakar.
//   Ekranda hiçbir avatar kalmayınca zamanlayıcı ve olay dinleyicisi kaldırılır.
// * Başkalarının avatar, fotoğraf ve ad değişikliği bu nedenle ekranda en geç ~3 dk içinde görünür.
//   Kendi değişikliğin önbelleğe hemen yazılır. Arkadaş listesi ve arama sonuçları da önbelleği tazeler.
// * İçeriği değişmeyen kayıt için yeni nesne üretilmez; ekrandaki avatarlar gereksiz yere yeniden çizilmez.

const TTL_MS = 2 * 60 * 1000
const REFRESH_CHECK_MS = 60 * 1000
const MAX_IDS_PER_QUERY = 100
const FIELDS = ['id', 'username', 'displayName', 'avatarKey', 'avatarPath', 'countryCode', 'bio']

const cache = new Map() // id → { profile, fetchedAt }
const queued = new Set()
const inFlight = new Set()
const listeners = new Set()
const retained = new Map() // id → ekranda kaç bileşen kullanıyor
let flushTimer = null
let refreshTimer = null

export function toPublicProfile(row) {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    avatarKey: row.avatar_key ?? null,
    avatarPath: row.avatar_path ?? null,
    countryCode: row.country_code ?? null,
    bio: row.bio ?? null,
  }
}

function notify() {
  listeners.forEach((listener) => listener())
}

function sameProfile(a, b) {
  return Boolean(a && b) && FIELDS.every((field) => a[field] === b[field])
}

// Kaydı yazar; içerik aynıysa eski nesneyi korur. Görünür bir değişiklik olduysa true döner.
function store(profile, fetchedAt) {
  const previous = cache.get(profile.id)?.profile
  const next = previous ? { ...previous, ...profile } : profile
  const changed = !sameProfile(previous, next)
  cache.set(profile.id, { profile: changed ? next : previous, fetchedAt })
  return changed
}

async function flush() {
  flushTimer = null
  const ids = [...queued].slice(0, MAX_IDS_PER_QUERY)
  ids.forEach((id) => {
    queued.delete(id)
    inFlight.add(id)
  })
  if (queued.size) flushTimer = setTimeout(flush, 0)
  if (!ids.length || !supabase) return

  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_key, avatar_path, country_code, bio')
    .in('id', ids)

  ids.forEach((id) => inFlight.delete(id))
  // Hata durumunda (ör. ağ yok) eski kayıtlar gösterilmeye devam eder; bir sonraki kontrolde tekrar denenir.
  if (error) return
  const now = Date.now()
  let changed = false
  for (const row of data) changed = store(toPublicProfile(row), now) || changed
  if (changed) notify()
}

export function requestProfile(id) {
  if (!id) return
  const entry = cache.get(id)
  if (entry && Date.now() - entry.fetchedAt < TTL_MS) return
  if (inFlight.has(id)) return
  queued.add(id)
  if (!flushTimer) flushTimer = setTimeout(flush, 0)
}

function refreshRetained() {
  if (document.visibilityState !== 'visible') return
  // requestProfile yalnızca süresi dolmuş kayıtları kuyruğa ekler; hepsi tek sorguda toplanır.
  retained.forEach((_count, id) => requestProfile(id))
}

function handleVisibility() {
  if (document.visibilityState === 'visible') refreshRetained()
}

function startRefreshing() {
  if (refreshTimer) return
  refreshTimer = setInterval(refreshRetained, REFRESH_CHECK_MS)
  document.addEventListener('visibilitychange', handleVisibility)
}

function stopRefreshingIfIdle() {
  if (retained.size || !refreshTimer) return
  clearInterval(refreshTimer)
  refreshTimer = null
  document.removeEventListener('visibilitychange', handleVisibility)
}

// Bir bileşen bu kullanıcının profilini ekranda gösterdiği sürece tutar. Dönen fonksiyon bırakır.
export function retainProfile(id) {
  if (!id) return () => {}
  retained.set(id, (retained.get(id) ?? 0) + 1)
  startRefreshing()
  requestProfile(id)

  let released = false
  return () => {
    if (released) return
    released = true
    const count = (retained.get(id) ?? 1) - 1
    if (count > 0) retained.set(id, count)
    else retained.delete(id)
    stopRefreshingIfIdle()
  }
}

export function getCachedProfile(id) {
  return cache.get(id)?.profile ?? null
}

// Arama, arkadaş listesi veya kendi profil güncellemen gibi taze veriler önbelleğe yazılır.
export function primeProfile(profile) {
  if (!profile?.id) return
  if (store(profile, Date.now())) notify()
}

// Çıkışta / kullanıcı değişince: önbellek ve bekleyen istekler temizlenir.
export function clearProfileCache() {
  cache.clear()
  queued.clear()
  clearTimeout(flushTimer)
  flushTimer = null
}

export function subscribeProfiles(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
