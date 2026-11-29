import { createSignedUrlCache } from './signedUrlCache'

// Profil fotoğrafları (özel "avatars" bucket'ı) için imzalı URL önbelleği: 1 saat geçerli,
// son 5 dk'da yenilenir. Ayrıntılar: signedUrlCache.js. Dışa aktarılan adlar önceki sürümle aynıdır.

export const AVATAR_BUCKET = 'avatars'

const avatarUrls = createSignedUrlCache({
  bucket: AVATAR_BUCKET,
  lifetimeSeconds: 60 * 60,
  refreshMarginMs: 5 * 60 * 1000,
})

export const requestAvatarUrl = avatarUrls.request
export const getAvatarUrl = avatarUrls.get
export const subscribeAvatarUrls = avatarUrls.subscribe
// Çıkışta / kullanıcı değişince: imzalı URL'ler ve bekleyen istekler temizlenir.
export const clearAvatarUrls = avatarUrls.clear
// Dosya silindiğinde önbellekten çıkarılır.
export const forgetAvatarUrl = avatarUrls.forget
