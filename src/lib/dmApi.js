import { toChatImage } from './chatImagesApi'
import { primeProfile } from './profileCache'
import { supabase } from './supabaseClient'

// Özel mesajlaşma (DM), engelleme ve şikâyet. Tüm işlemler RPC'lerle; sunucu kimliği auth.uid() ile
// belirler, konuşmayı (ben, karşı taraf) çiftinden bulur. Mesaj içeriği Realtime ile gelmez.

export const DM_MAX_LENGTH = 500
export const REPORT_DETAILS_MAX = 300
export const REPORT_REASONS = [
  { value: 'spam', label: 'Spam veya istenmeyen mesaj' },
  { value: 'harassment', label: 'Taciz veya zorbalık' },
  { value: 'inappropriate', label: 'Uygunsuz içerik' },
  { value: 'impersonation', label: 'Başkasının kimliğine bürünme' },
  { value: 'other', label: 'Diğer' },
]

async function rpc(name, params) {
  if (!supabase) return { data: null, error: { code: 'not_configured' } }
  const { data, error } = await supabase.rpc(name, params)
  return { data, error }
}

function mapResult({ data, error }, mapper) {
  if (error) return { data: null, error }
  return { data: mapper(data), error: null }
}

function toInviteRoom(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    topic: row.topic,
    capacity: row.capacity,
    memberCount: row.member_count,
    isOpen: row.is_open,
  }
}

export function toDmMessage(row) {
  return {
    id: Number(row.id),
    senderId: row.sender_id,
    kind: row.kind,
    body: row.body ?? null,
    createdAt: row.created_at,
    // Davet kartı yalnızca sunucunun ürettiği 'room_invite' mesajlarında gösterilir.
    room: row.kind === 'room_invite' ? toInviteRoom(row.room) : null,
    // Fotoğraf: { id, path, width, height } veya null.
    image: toChatImage(row.image),
    hasImage: Boolean(row.image) || (row.kind === 'text' && row.body == null),
  }
}

function toUser(row) {
  const user = {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    avatarKey: row.avatar_key ?? null,
    avatarPath: row.avatar_path ?? null,
    countryCode: row.country_code ?? null,
  }
  primeProfile(user)
  return user
}

export async function fetchDmMessages(userId, { afterId = null, beforeId = null } = {}) {
  return mapResult(
    await rpc('get_dm_messages', { p_user_id: userId, p_after_id: afterId, p_before_id: beforeId }),
    (data) => ({
      conversationId: data.conversation_id,
      messages: data.messages.map(toDmMessage),
      reset: data.reset,
      hasMoreBefore: data.has_more_before,
      lastReadId: Number(data.last_read_id ?? 0),
      canSend: data.can_send,
      blockedByMe: data.blocked_by_me,
    }),
  )
}

export async function sendDm(userId, body) {
  return mapResult(await rpc('send_dm', { p_user_id: userId, p_body: body }), (data) => ({
    conversationId: data.conversation_id,
    message: toDmMessage(data.message),
  }))
}

// Fotoğraf (+ isteğe bağlı metin). Arkadaşlık ve engel kontrolü sunucuda, kilit altında.
export async function sendDmImage(userId, body, imageId) {
  return mapResult(
    await rpc('send_dm_image', { p_user_id: userId, p_body: body || null, p_image_id: imageId }),
    (data) => ({ conversationId: data.conversation_id, message: toDmMessage(data.message) }),
  )
}

export async function sendDmRoomInvite(userId) {
  return mapResult(await rpc('send_dm_room_invite', { p_user_id: userId }), (data) => ({
    conversationId: data.conversation_id,
    message: toDmMessage(data.message),
  }))
}

export async function markDmRead(userId, messageId) {
  return rpc('mark_dm_read', { p_user_id: userId, p_message_id: messageId })
}

export async function fetchDmOverview() {
  return mapResult(await rpc('get_dm_overview'), (data) =>
    data.conversations.map((row) => ({
      conversationId: row.conversation_id,
      user: toUser(row.user),
      lastMessage: row.last_message
        ? {
            kind: row.last_message.kind,
            preview: row.last_message.preview,
            hasImage: Boolean(row.last_message.has_image),
            fromMe: row.last_message.from_me,
            createdAt: row.last_message.created_at,
          }
        : null,
      lastMessageId: Number(row.last_message_id ?? 0),
      unreadCount: row.unread_count,
      canSend: row.can_send,
    })),
  )
}

export async function fetchDmUnreadSummary() {
  return mapResult(await rpc('get_dm_unread_summary'), (data) => ({
    totalUnread: data.total_unread ?? 0,
    latestMessageId: Number(data.latest_message_id ?? 0),
    // Herhangi bir konuşmaya yeni mesaj gelince değişir (konuşmalar arası commit sırasından bağımsız).
    activityKey: data.activity_key ?? '',
  }))
}

// Engelleme ve şikâyet
export async function blockUser(userId) {
  return rpc('block_user', { p_user_id: userId })
}

export async function unblockUser(userId) {
  return rpc('unblock_user', { p_user_id: userId })
}

export async function fetchBlockedUsers() {
  return mapResult(await rpc('get_blocked_users'), (rows) => rows.map(toUser))
}

export async function reportUser({ userId, reason, details, messageId = null }) {
  return rpc('report_user', {
    p_user_id: userId,
    p_reason: reason,
    p_details: details || null,
    p_message_id: messageId,
  })
}
