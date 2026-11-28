// Çalışma süresi hesapları. Tüm süreler sunucunun verdiği zaman damgalarından türetilir;
// istemci yalnızca ekranda gösterilecek anlık değeri hesaplar, hiçbir süreyi sunucuya göndermez.

export function startOfLocalDay(ms) {
  const date = new Date(ms)
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

// Sunucudaki son bağlantı sinyali bu süreden eskiyse katılımcı "Bağlantı yok" gösterilir.
// Sinyal 30 sn'de bir gönderilir, ekran da 30 sn'de bir yenilenir; 100 sn kısa gecikmeleri tolere eder.
// Yalnızca görüntü içindir; oturumun kapatılmasına sunucu karar verir (150 sn).
export const ONLINE_GRACE_MS = 100000

export function isMemberOnline(member, nowMs) {
  if (!member.lastSeenAt) return false
  return nowMs - Date.parse(member.lastSeenAt) <= ONLINE_GRACE_MS
}

export function secondsBetween(fromMs, toMs) {
  return Math.max(0, Math.floor((toMs - fromMs) / 1000))
}

// 65 → "01:05", 3725 → "1:02:05"
export function formatClock(totalSeconds) {
  const seconds = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(seconds / 3600)
  const minutes = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')
  const rest = String(seconds % 60).padStart(2, '0')
  return hours > 0 ? `${hours}:${minutes}:${rest}` : `${minutes}:${rest}`
}

// Bir katılımcının mevcut durum süresi ve bugünkü toplam çalışma süresi.
// Bağlantısı kopmuş katılımcının süresi son görülme anında durdurulur.
export function getMemberTiming(member, { nowMs, dayStartMs, isOnline }) {
  const sinceMs = member.statusSince ? Date.parse(member.statusSince) : null
  const lastSeenMs = member.lastSeenAt ? Date.parse(member.lastSeenAt) : null
  const endMs = isOnline || lastSeenMs === null ? nowMs : Math.min(nowMs, lastSeenMs)

  const currentSeconds = sinceMs === null ? 0 : secondsBetween(sinceMs, endMs)

  let todaySeconds = member.todayFocusSeconds ?? 0
  if (member.status === 'focus' && sinceMs !== null) {
    todaySeconds += secondsBetween(Math.max(sinceMs, dayStartMs), endMs)
  }

  return { currentSeconds, todaySeconds }
}

export const STUDY_STATUS_LABELS = {
  idle: 'Hazırlanıyor',
  focus: 'Çalışıyor',
  break: 'Molada',
  offline: 'Bağlantı yok',
}
