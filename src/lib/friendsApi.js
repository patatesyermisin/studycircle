import { primeProfile } from './profileCache'
import { toStudySummary } from './statsApi'
import { supabase } from './supabaseClient'

// Kullanıcı arama, profil görüntüleme, arkadaşlık işlemleri ve çevrim içi sinyali.
// Tüm işlemler RPC'lerle yapılır; sunucu her çağrıda auth.uid() ile kimliği belirler.

export const SEARCH_MIN_LENGTH = 2

// Yaklaşık durum etiketleri. Çalışma/mola mevcut study_sessions verisinden gelir.
export const PRESENCE_LABELS = {
  focus: 'Çalışıyor',
  break: 'Molada',
  online: 'Çevrim içi',
  offline: 'Çevrim dışı',
}

// Listelerde sıralama: çalışanlar, moladakiler, çevrim içi olanlar, çevrim dışı olanlar.
export const PRESENCE_ORDER = { focus: 0, break: 1, online: 2, offline: 3 }

async function rpc(name, params) {
  if (!supabase) return { data: null, error: { code: 'not_configured' } }
  const { data, error } = await supabase.rpc(name, params)
  return { data, error }
}

function toRoom(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    topic: row.topic,
    capacity: row.capacity,
    memberCount: row.member_count,
  }
}

// relation: 'self' | 'friends' | 'outgoing' | 'incoming' | 'none'
// presence: 'focus' | 'break' | 'online' | 'offline' | null (arkadaş değilse)
function toUserCard(row) {
  const card = {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    avatarKey: row.avatar_key ?? null,
    avatarPath: row.avatar_path ?? null,
    countryCode: row.country_code ?? null,
    bio: row.bio ?? null,
    relation: row.relation,
    presence: row.presence ?? null,
    room: toRoom(row.room),
    // Yalnızca profil penceresinde (get_user_profile) gelir.
    blockedByMe: row.blocked_by_me ?? false,
    canMessage: row.can_message ?? false,
    // Gelişmiş profil: yalnızca get_user_profile'da ve yalnızca izleyicinin görmesine izin verilen
    // alanlar gelir (sunucu süzer). Gelmeyen alan gösterilmez.
    details: row.details ?? {},
    // Çalışma istatistikleri: kendin için her zaman; başkaları için yalnızca paylaşıldıysa (sunucu süzer).
    stats: toStudySummary(row.stats),
  }
  // Aynı kişinin avatarı lobi ve sohbette de güncel görünsün.
  primeProfile({
    id: card.id,
    username: card.username,
    displayName: card.displayName,
    avatarKey: card.avatarKey,
    avatarPath: card.avatarPath,
    countryCode: card.countryCode,
  })
  return card
}

function mapResult({ data, error }, mapper) {
  if (error) return { data: null, error }
  return { data: mapper(data), error: null }
}

export async function searchUsers(query) {
  return mapResult(await rpc('search_users', { p_query: query }), (rows) => rows.map(toUserCard))
}

export async function fetchUserProfile(userId) {
  return mapResult(await rpc('get_user_profile', { p_user_id: userId }), toUserCard)
}

export async function fetchFriendsOverview() {
  return mapResult(await rpc('get_friends_overview'), (data) => ({
    friends: data.friends.map(toUserCard),
    incoming: data.incoming.map(toUserCard),
    outgoing: data.outgoing.map(toUserCard),
  }))
}

const toRelation = (data) => data.relation

export async function sendFriendRequest(userId) {
  return mapResult(await rpc('send_friend_request', { p_user_id: userId }), toRelation)
}

export async function respondFriendRequest(userId, accept) {
  return mapResult(await rpc('respond_friend_request', { p_user_id: userId, p_accept: accept }), toRelation)
}

export async function cancelFriendRequest(userId) {
  return mapResult(await rpc('cancel_friend_request', { p_user_id: userId }), toRelation)
}

export async function removeFriend(userId) {
  return mapResult(await rpc('remove_friend', { p_user_id: userId }), toRelation)
}

// Arayüzdeki tek giriş noktası: 'send' | 'accept' | 'reject' | 'cancel' | 'remove'.
// Başarılıysa yeni ilişki durumunu döndürür.
export function runFriendAction(action, userId) {
  switch (action) {
    case 'send':
      return sendFriendRequest(userId)
    case 'accept':
      return respondFriendRequest(userId, true)
    case 'reject':
      return respondFriendRequest(userId, false)
    case 'cancel':
      return cancelFriendRequest(userId)
    case 'remove':
      return removeFriend(userId)
    default:
      return Promise.resolve({ data: null, error: { code: 'invalid_action' } })
  }
}

export async function pingPresence() {
  return rpc('ping_presence')
}

export async function clearPresence() {
  return rpc('clear_presence')
}
