import { useEffect, useState } from 'react'
import { fetchProfile } from '../lib/profilesApi'

// Oturum açan kullanıcının profilini (kullanıcı adı, görünen ad) yükler.
// Profil yüklenemezse null kalır; arayüz Auth bilgileriyle çalışmaya devam eder.
export default function useProfile(userId) {
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    let active = true

    fetchProfile(userId).then(({ data }) => {
      if (active) setProfile(data)
    })

    return () => {
      active = false
    }
  }, [userId])

  return profile
}
