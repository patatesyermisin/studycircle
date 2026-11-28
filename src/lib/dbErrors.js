// Supabase veritabanı hatalarını Türkçe, kullanıcı dostu mesajlara çevirir.
// Hata ayrıntıları konsola yazdırılmaz.
export function getDbErrorMessage(error, fallback) {
  if (!error) return ''

  const message = typeof error.message === 'string' ? error.message : ''

  if (error.name === 'TypeError' || message.includes('Failed to fetch') || message.includes('NetworkError')) {
    return 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.'
  }
  // Tablo henüz oluşturulmamış (migration uygulanmamış).
  if (error.code === 'PGRST205' || error.code === '42P01') {
    return 'Veritabanı kurulumu tamamlanmamış. Lütfen daha sonra tekrar dene.'
  }
  if (error.code === '42501') {
    return 'Bu işlem için yetkin yok. Çıkış yapıp tekrar giriş yapmayı dene.'
  }
  if (error.code === 'PGRST301' || error.code === 'PGRST303') {
    return 'Oturumunun süresi dolmuş. Lütfen tekrar giriş yap.'
  }
  return fallback
}
