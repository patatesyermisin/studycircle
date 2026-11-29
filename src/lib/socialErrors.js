import { CHAT_IMAGE_MESSAGES } from './chatImageErrors'
import { getDbErrorMessage } from './dbErrors'

// Profil ve arkadaşlık işlemlerinin hata kodları için Türkçe mesajlar.
// Sohbet fotoğrafı kodları önce eklenir; profil fotoğrafına özgü aynı adlı kodlar aşağıda üzerine yazar.
const SOCIAL_MESSAGES = {
  ...CHAT_IMAGE_MESSAGES,
  // Profil
  display_name_invalid: 'Görünen ad 2–40 karakter olmalı.',
  username_invalid: 'Kullanıcı adı 3–30 karakter olmalı; yalnızca küçük harf (a-z), rakam ve alt çizgi (_) içerebilir.',
  username_taken: 'Bu kullanıcı adı başka biri tarafından kullanılıyor. Farklı bir ad dene.',
  bio_too_long: 'Biyografi en fazla 150 karakter olabilir.',
  country_invalid: 'Geçersiz ülke seçimi.',
  avatar_invalid: 'Geçersiz avatar seçimi.',
  avatar_file_missing: 'Fotoğraf yüklenemedi. Lütfen tekrar dene.',
  profile_not_found: 'Profil bulunamadı.',
  // Gelişmiş profil
  profile_details_invalid: 'Profil bilgileri kaydedilemedi. Sayfayı yenileyip tekrar dene.',
  too_many_roles: 'En fazla 3 rol seçebilirsin.',
  roles_invalid: 'Geçersiz rol seçimi.',
  languages_invalid: 'Geçersiz dil seçimi (en fazla 10 dil).',
  education_invalid: 'Geçersiz eğitim seviyesi.',
  visibility_invalid: 'Geçersiz paylaşım ayarı.',
  university_invalid: 'Seçilen üniversite katalogda bulunamadı. Listeden yeniden seç veya elle ekle.',
  department_invalid: 'Seçilen bölüm katalogda bulunamadı. Listeden yeniden seç veya elle ekle.',
  profile_text_invalid: 'Üniversite, şirket, bölüm ve uzmanlık alanları 2–80 karakter olmalı.',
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
  cannot_send_request: 'Bu kullanıcıya arkadaşlık isteği gönderilemiyor.',
  // Özel mesajlar
  cannot_message: 'Bu kişiye mesaj gönderemezsin. Yalnızca arkadaşlarınla mesajlaşabilirsin.',
  empty_message: 'Boş mesaj gönderilemez.',
  message_too_long: 'Mesaj en fazla 500 karakter olabilir.',
  rate_limited: 'Çok hızlı mesaj gönderiyorsun. Birkaç saniye bekleyip tekrar dene.',
  duplicate_message: 'Aynı mesajı az önce gönderdin.',
  no_public_room: 'Davet gönderebilmek için herkese açık bir lobide olmalısın.',
  message_not_found: 'Mesaj bulunamadı.',
  // Engelleme ve şikâyet
  cannot_block_self: 'Kendini engelleyemezsin.',
  cannot_report_self: 'Kendini şikâyet edemezsin.',
  report_reason_invalid: 'Lütfen bir şikâyet nedeni seç.',
  report_details_too_long: 'Açıklama en fazla 300 karakter olabilir.',
  report_message_invalid: 'Bu mesaj şikâyet edilemez.',
  report_rate_limited: 'Kısa sürede çok fazla şikâyet gönderdin. Lütfen daha sonra tekrar dene.',
  already_reported: 'Bunu kısa süre önce zaten şikâyet ettin.',
  not_authenticated: 'Oturumunun süresi dolmuş. Lütfen tekrar giriş yap.',
  not_configured: 'Sunucu bağlantısı yapılandırılmamış.',
}

export function getSocialErrorMessage(error, fallback) {
  if (!error) return ''
  const key = error.code === 'P0001' ? error.message : error.code
  if (SOCIAL_MESSAGES[key]) return SOCIAL_MESSAGES[key]
  // RPC bulunamadı: migration uygulanmamış.
  if (error.code === 'PGRST202') {
    return 'Bu özellik için veritabanı kurulumu tamamlanmamış. Lütfen daha sonra tekrar dene.'
  }
  return getDbErrorMessage(error, fallback)
}
