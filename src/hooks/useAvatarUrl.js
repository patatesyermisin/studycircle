import { useEffect, useSyncExternalStore } from 'react'
import { getAvatarUrl, requestAvatarUrl, subscribeAvatarUrls } from '../lib/avatarUrls'

// Profil fotoğrafının imzalı URL'si (önbellekten). Yüklenene kadar null döner.
export default function useAvatarUrl(path) {
  const url = useSyncExternalStore(subscribeAvatarUrls, () => (path ? getAvatarUrl(path) : null))

  useEffect(() => {
    requestAvatarUrl(path)
  }, [path])

  return url
}
