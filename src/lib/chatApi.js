import { supabase } from './supabaseClient'

// Lobi sohbeti. Tabloya doğrudan erişim yoktur; okuma ve yazma RPC fonksiyonlarıyla yapılır.
// Sunucu her çağrıda aktif üyeliği kontrol eder.

export const MESSAGE_MAX_LENGTH = 500

async function rpc(name, params) {
  if (!supabase) return { data: null, error: { code: 'not_configured' } }
  const { data, error } = await supabase.rpc(name, params)
  return { data, error }
}

function toMessage(row) {
  return {
    id: Number(row.id),
    userId: row.user_id,
    displayName: row.display_name,
    username: row.username,
    body: row.body,
    createdAt: row.created_at,
  }
}

// afterId verilmezse son 50 mesaj; verilirse yalnızca ondan sonrakiler.
// reset = true ise istemci listesini dönen mesajlarla değiştirir.
export async function fetchRoomMessages(roomId, afterId = null) {
  const { data, error } = await rpc('get_room_messages', { p_room_id: roomId, p_after_id: afterId })
  if (error) return { data: null, error }
  return { data: { messages: data.messages.map(toMessage), reset: data.reset }, error: null }
}

export async function sendRoomMessage(roomId, body) {
  const { data, error } = await rpc('send_room_message', { p_room_id: roomId, p_body: body })
  if (error) return { data: null, error }
  return { data: toMessage(data), error: null }
}
