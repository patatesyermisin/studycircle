import { useEffect, useSyncExternalStore } from 'react'
import {
  getChatImageUrl,
  hasChatImageUrlFailed,
  requestChatImageUrl,
  subscribeChatImageUrls,
} from '../lib/chatImageUrls'

// Sohbet fotoğrafının kısa süreli imzalı URL'si. enabled = false iken (görsel henüz ekrana
// yaklaşmadıysa) URL istenmez; gereksiz imzalı URL isteği oluşmaz.
export default function useChatImageUrl(path, enabled) {
  const url = useSyncExternalStore(subscribeChatImageUrls, () => (path ? getChatImageUrl(path) : null))
  const failed = useSyncExternalStore(subscribeChatImageUrls, () => (path ? hasChatImageUrlFailed(path) : false))

  useEffect(() => {
    if (enabled) requestChatImageUrl(path)
  }, [path, enabled])

  return { url, failed }
}
