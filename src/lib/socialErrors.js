import { getDbErrorMessage } from './dbErrors'

// Profil ve arkadaşlık işlemlerinin hata kodları için Türkçe mesajlar.
const SOCIAL_MESSAGES = {
  // Profil
  display_name_invalid: 'Görünen ad 2–40 karakter olmalı.',
  username_invalid: 'Kullanıcı adı 3–30 karakter olmalı; yalnızca küçük harf (a-z), rakam ve alt çizgi (_) içerebilir.',
  username_taken: 'Bu kullanıcı adı başka biri tarafından kullanılıyor. Farklı bir ad dene.',
  bio_too_long: 'Biyografi en fazla 150 karakter olabilir.',
  country_invalid: 'Geçersiz ülke seçimi.',
  avatar_invalid: 'Geçersiz avatar seçimi.',
  avatar_file_missing: 'Fotoğraf yüklenemedi. Lütfen tekrar dene.',
  profile_not_found: 'Profil bulunamadı.',
  // Fotoğraf hazırlama ve yükleme
  image_type: 'Yalnızca JPEG, PNG veya WebP fotoğraf yükleyebilirsin.',
  image_too_large: 'Fotoğraf en fazla 5 MB olabilir.',
  image_unreadable: 'Bu dosya okunamadı. Başka bir fotoğraf dene.',
  upload_failed: 'Fotoğraf yüklenemedi. İnternet bağlantını kontrol edip tekrar dene.',
  // Arkadaşlık
  cannot_friend_self: 'Kendine arkadaşlık isteği gönderemezsin.',
  user_not_found: 'Kullanıcı bulunamadı.',
  already_friends: 'Zaten arkadaşsınız.',
  request_already_sent: 'Bu kişiye zaten bir istek gönderdin.',
  request_not_found: 'Bu istek artık geçerli değil.',
  not_friends: 'Bu kişiyle arkadaş değilsiniz.',
  too_many_pending: 'Yanıt bekleyen çok fazla isteğin var. Bazılarını iptal edip tekrar dene.',
  friend_rate_limited: 'Kısa sürede çok fazla istek gönderdin. Birkaç dakika sonra tekrar dene.',
  not_authenticated: 'Oturumunun süresi dolmuş. Lütfen tekrar giriş yap.',
  not_configured: 'Sunucu bağlantısı yapılandırılmamış.',
}

export function getSocialErrorMessage(error, fallback) {
  if (!error) return ''
  const key = error.code === 'P0001' ? error.message : error.code
  if (SOCIAL_MESSAGES[key]) return SOCIAL_MESSAGES[key]
  // RPC bulunamadı: migration uygulanmamış.
  if (error.code === 'PGRST202') {
    return 'Profil ve arkadaşlık sistemi için veritabanı kurulumu tamamlanmamış. Lütfen daha sonra tekrar dene.'
  }
  return getDbErrorMessage(error, fallback)
}
