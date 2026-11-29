import { toChatImage } from './chatImagesApi'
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
    // Yalnızca fotoğraf mesajında metin yoktur (null).
    body: row.body ?? null,
    createdAt: row.created_at,
    // Fotoğraf mesajı: { id, path, width, height }. Süresi dolmuşsa null (has_image ile birlikte).
    image: toChatImage(row.image),
    // Metinsiz mesaj her zaman fotoğraf mesajıdır; görsel kaldırılmışsa yer tutucu gösterilir.
    hasImage: Boolean(row.image) || row.body == null,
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

// Fotoğraf (+ isteğe bağlı metin). imageId, uploadChatImage ile alınmış yükleme kaydıdır;
// sunucu sahipliği, lobiyi, dosyanın varlığını ve tek kullanımı doğrular.
export async function sendRoomImageMessage(roomId, body, imageId) {
  const { data, error } = await rpc('send_room_image_message', {
    p_room_id: roomId,
    p_body: body || null,
    p_image_id: imageId,
  })
  if (error) return { data: null, error }
  return { data: toMessage(data), error: null }
}
