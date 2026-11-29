import { CHAT_IMAGE_MESSAGES } from './chatImageErrors'
import { getDbErrorMessage } from './dbErrors'

// Lobi RPC fonksiyonlarının döndürdüğü hata kodlarının Türkçe karşılıkları.
const ROOM_MESSAGES = {
  // Lobi sohbetinde fotoğraf
  ...CHAT_IMAGE_MESSAGES,
  already_in_room:
    'Zaten bir lobidesin. Başka bir lobiye geçmeden önce mevcut lobinden ayrılmalısın.',
  room_full: 'Bu lobi dolu. Başka bir lobiye katılabilir veya yeni bir lobi oluşturabilirsin.',
  room_not_found: 'Lobi bulunamadı.',
  room_closed: 'Bu lobi kapanmış.',
  invalid_invite: 'Davet kodu geçersiz. Kodu kontrol edip tekrar dene.',
  not_member: 'Bu lobinin üyesi değilsin.',
  no_active_session: 'Aktif bir çalışma oturumun yok.',
  invalid_input: 'Girilen bilgiler geçersiz. Lütfen kontrol edip tekrar dene.',
  not_authenticated: 'Oturumunun süresi dolmuş. Lütfen tekrar giriş yap.',
  not_configured: 'Sunucu bağlantısı yapılandırılmamış.',
  // Lobi sohbeti
  empty_message: 'Boş mesaj gönderilemez.',
  message_too_long: 'Mesaj en fazla 500 karakter olabilir.',
  rate_limited: 'Çok hızlı mesaj gönderiyorsun. Birkaç saniye bekleyip tekrar dene.',
  duplicate_message: 'Aynı mesajı az önce gönderdin.',
}

export function getRoomErrorMessage(error, fallback) {
  if (!error) return ''

  const key = error.code === 'P0001' ? error.message : error.code
  if (ROOM_MESSAGES[key]) return ROOM_MESSAGES[key]
  // Kısıt ihlali (ör. lobi adı uzunluğu)
  if (error.code === '23514') return ROOM_MESSAGES.invalid_input
  // RPC fonksiyonu bulunamadı: migration uygulanmamış.
  if (error.code === 'PGRST202') {
    return 'Lobi sistemi için veritabanı kurulumu tamamlanmamış. Lütfen daha sonra tekrar dene.'
  }
  return getDbErrorMessage(error, fallback)
}

export function isRoomError(error, code) {
  return error?.code === 'P0001' && error.message === code
}
