import { useCallback, useEffect, useState } from 'react'
import { getDbErrorMessage } from '../lib/dbErrors'
import { fetchMyStudyStats } from '../lib/statsApi'

// Kendi çalışma istatistiklerin: sayfa açılınca tek RPC; sekmeye dönünce sessizce yenilenir.
// Zamanlayıcı/polling yoktur. refreshKey değişince (ör. lobi durumu) de yenilenir.
export default function useStudyStats(refreshKey) {
  const [stats, setStats] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true
    fetchMyStudyStats().then(({ data, error: statsError }) => {
      if (!active) return
      if (statsError) {
        setError(
          statsError.code === 'PGRST202'
            ? 'İstatistikler için veritabanı kurulumu henüz tamamlanmadı.'
            : getDbErrorMessage(statsError, 'İstatistikler yüklenemedi. Lütfen tekrar dene.'),
        )
        setStatus('error')
        return
      }
      setStats(data)
      setError('')
      setStatus('ready')
    })
    return () => {
      active = false
    }
  }, [reloadToken, refreshKey])

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])

  useEffect(() => {
    function handleVisibility() {
      if (document.visibilityState === 'visible') reload()
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [reload])

  return { stats, status, error, reload }
}
