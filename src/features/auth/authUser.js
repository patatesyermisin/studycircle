// Supabase kullanıcı nesnesiyle ilgili yardımcılar.

// E-posta doğrulaması kapalıyken Supabase kullanıcıyı otomatik onaylar ve bu alanları doldurur.
// Doğrulama ileride açılırsa, doğrulanmamış kullanıcılar burada elenir; ek kod gerekmez.
export function isVerifiedUser(user) {
  return Boolean(user?.email_confirmed_at || user?.confirmed_at)
}

// Görünen ad user_metadata içinde tutulur. Kullanıcı tarafından değiştirilebildiği için
// yalnızca görüntüleme amacıyla kullanılır, yetkilendirme için kullanılmaz.
export function getDisplayName(user) {
  const displayName = user?.user_metadata?.display_name?.trim()
  if (displayName) return displayName
  return user?.email?.split('@')[0] || 'Öğrenci'
}
