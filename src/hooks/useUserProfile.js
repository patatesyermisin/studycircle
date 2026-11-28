import { useEffect, useSyncExternalStore } from 'react'
import { getCachedProfile, retainProfile, subscribeProfiles } from '../lib/profileCache'

// Bir kullanıcının herkese açık profil görünümü (önbellekten; gerekirse toplu sorguyla alınır).
// Bileşen ekranda kaldığı sürece profil otomatik yenilenir (bkz. profileCache.js); kapanınca bırakılır.
export default function useUserProfile(userId) {
  const profile = useSyncExternalStore(subscribeProfiles, () => (userId ? getCachedProfile(userId) : null))

  useEffect(() => retainProfile(userId), [userId])

  return profile
}
