import { useCallback, useEffect, useState } from 'react'
import { fetchProfile } from '../lib/profilesApi'

// Oturum açan kullanıcının profili (kullanıcı adı, görünen ad, avatar, ülke, biyografi).
// Profil yüklenemezse null kalır; arayüz Auth bilgileriyle çalışmaya devam eder.
// applyProfile: profil düzenleme sonrası sunucunun döndürdüğü güncel profil buraya yazılır.
export default function useProfile(userId) {
  const [profile, setProfile] = useState(null)
  const [status, setStatus] = useState('loading')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true

    fetchProfile(userId).then(({ data }) => {
      if (!active) return
      setProfile(data)
      setStatus(data ? 'ready' : 'error')
    })

    return () => {
      active = false
    }
  }, [userId, reloadToken])

  const applyProfile = useCallback((next) => {
    if (next) setProfile((current) => ({ ...current, ...next }))
  }, [])

  const reload = useCallback(() => {
    setStatus('loading')
    setReloadToken((token) => token + 1)
  }, [])

  return { profile, status, applyProfile, reload }
}
