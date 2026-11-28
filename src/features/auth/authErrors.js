// Supabase Auth hata kodlarını Türkçe, kullanıcı dostu mesajlara çevirir.
// Hata ayrıntıları (e-posta, şifre, token) hiçbir zaman konsola yazdırılmaz.
const MESSAGES = {
  invalid_credentials: 'E-posta adresi veya şifre hatalı.',
  email_not_confirmed:
    'E-posta adresin henüz doğrulanmadı. Gelen kutundaki bağlantıya tıkladıktan sonra giriş yapabilirsin.',
  user_already_exists: 'Bu e-posta adresiyle kayıtlı bir hesap zaten var. Giriş yapmayı dene.',
  email_exists: 'Bu e-posta adresiyle kayıtlı bir hesap zaten var. Giriş yapmayı dene.',
  weak_password: 'Bu şifre çok zayıf. Daha uzun ve tahmin edilmesi zor bir şifre seç.',
  same_password: 'Yeni şifre eskisinden farklı olmalı.',
  over_request_rate_limit: 'Çok fazla deneme yapıldı. Lütfen biraz bekleyip tekrar dene.',
  over_email_send_rate_limit: 'Çok fazla e-posta gönderildi. Lütfen biraz bekleyip tekrar dene.',
  signup_disabled: 'Şu anda yeni hesap oluşturulamıyor.',
  email_provider_disabled: 'E-posta ile giriş şu anda kapalı.',
  email_address_invalid: 'Bu e-posta adresi kabul edilmedi. Farklı bir adres dene.',
  validation_failed: 'Girilen bilgiler geçersiz. Lütfen kontrol edip tekrar dene.',
}

export function getAuthErrorMessage(error) {
  if (!error) return ''
  if (error.code && MESSAGES[error.code]) return MESSAGES[error.code]
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) {
    return 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.'
  }
  return 'Beklenmeyen bir hata oluştu. Lütfen tekrar dene.'
}
