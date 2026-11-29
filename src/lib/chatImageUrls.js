import { createSignedUrlCache } from './signedUrlCache'

// Sohbet fotoğrafları (özel "chat-images" bucket'ı) için KISA süreli imzalı URL önbelleği:
// 10 dk geçerli, son 2 dk'da yenilenir. URL yalnızca görsel ekrana yaklaştığında istenir
// (ChatImage bileşeni). Süresi boyunca bağlantıya sahip olan herkes görseli açabilir; bu nedenle
// süre kısa tutulur ve URL'ler kaydedilmez, Realtime ile yayınlanmaz.

export const CHAT_IMAGE_BUCKET = 'chat-images'

const chatImageUrls = createSignedUrlCache({
  bucket: CHAT_IMAGE_BUCKET,
  lifetimeSeconds: 10 * 60,
  refreshMarginMs: 2 * 60 * 1000,
})

export const requestChatImageUrl = chatImageUrls.request
export const getChatImageUrl = chatImageUrls.get
export const hasChatImageUrlFailed = chatImageUrls.hasFailed
export const subscribeChatImageUrls = chatImageUrls.subscribe
export const clearChatImageUrls = chatImageUrls.clear
