import { supabase } from './supabaseClient'

// Çalışma lobileri ve çalışma oturumları. Tüm yazma işlemleri veritabanındaki
// RPC fonksiyonlarıyla yapılır; kapasite, davet kodu ve süre hesapları sunucudadır.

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
    description: row.description,
    capacity: row.capacity,
    visibility: row.visibility,
    createdBy: row.created_by,
    ownerDisplayName: row.owner_display_name,
    ownerUsername: row.owner_username,
  }
}

function toMember(row) {
  return {
    userId: row.user_id,
    displayName: row.display_name,
    username: row.username,
    role: row.role,
    joinedAt: row.joined_at,
    status: row.status,
    statusSince: row.status_since,
    lastSeenAt: row.last_seen_at,
    todayFocusSeconds: row.today_focus_seconds,
  }
}

function toMyState(row) {
  if (!row) return null
  return {
    roomId: row.room_id,
    status: row.status,
    statusSince: row.status_since,
    sessionId: row.session_id,
    lastSessionStatus: row.last_session_status,
    serverNow: row.server_now,
  }
}

function toListedRoom(row) {
  return {
    id: row.id,
    name: row.name,
    topic: row.topic,
    description: row.description,
    capacity: row.capacity,
    memberCount: row.member_count,
    ownerDisplayName: row.owner_display_name,
    createdAt: row.created_at,
  }
}

function mapResult(result, mapper) {
  if (result.error) return { data: null, error: result.error }
  return { data: mapper(result.data), error: null }
}

export async function fetchMyRoom() {
  return mapResult(await rpc('get_my_room'), (data) => ({
    room: toRoom(data.room),
    myState: toMyState(data.my_state),
  }))
}

export async function fetchRoomState(roomId, dayStartIso) {
  return mapResult(
    await rpc('get_room_state', { p_room_id: roomId, p_day_start: dayStartIso }),
    (data) => ({
      serverNow: data.server_now,
      room: toRoom(data.room),
      members: data.members.map(toMember),
      myState: toMyState(data.my_state),
    }),
  )
}

export async function listPublicRooms(search) {
  return mapResult(await rpc('list_public_rooms', { p_search: search || null }), (data) =>
    data.map(toListedRoom),
  )
}

export async function createRoom({ name, topic, description, capacity, visibility }) {
  return mapResult(
    await rpc('create_room', {
      p_name: name,
      p_topic: topic,
      p_description: description,
      p_capacity: capacity,
      p_visibility: visibility,
    }),
    (data) => ({ roomId: data.room_id, inviteCode: data.invite_code }),
  )
}

export async function joinPublicRoom(roomId) {
  return mapResult(await rpc('join_public_room', { p_room_id: roomId }), (data) => ({
    roomId: data.room_id,
  }))
}

export async function joinRoomWithCode(code) {
  return mapResult(await rpc('join_room_with_code', { p_code: code }), (data) => ({
    roomId: data.room_id,
  }))
}

export async function leaveRoom() {
  return mapResult(await rpc('leave_room'), toMyState)
}

export async function fetchInviteCode(roomId) {
  return rpc('get_room_invite_code', { p_room_id: roomId })
}

export async function startFocus() {
  return mapResult(await rpc('start_focus'), toMyState)
}

export async function startBreak() {
  return mapResult(await rpc('start_break'), toMyState)
}

export async function endSession() {
  return mapResult(await rpc('end_session'), toMyState)
}

export async function sendHeartbeat() {
  return mapResult(await rpc('heartbeat'), (data) => ({
    isMember: data.is_member,
    myState: toMyState(data.my_state),
    // Lobinin son sohbet mesajının numarası (mesaj yoksa veya sohbet migration'ı uygulanmadıysa null).
    lastMessageId: data.last_message_id == null ? null : Number(data.last_message_id),
  }))
}
