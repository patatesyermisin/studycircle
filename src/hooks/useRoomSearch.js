import { useCallback, useEffect, useState } from 'react'
import { getRoomErrorMessage } from '../lib/roomErrors'
import { searchPublicRooms } from '../lib/roomsApi'

// Sayfa görünürken dağılımların ve üye sayılarının yenilenme aralığı. Yeni Realtime kanalı açılmaz;
// sekme arka plandayken istek gönderilmez, sekmeye dönülünce hemen yenilenir.
const REFRESH_INTERVAL_MS = 60 * 1000

// Çalışma Odaları sayfasındaki global arama. Arama metni veya filtreler değişince kısa bir
// gecikmeyle tek RPC çağrılır (lobiler, dağılımlar ve filtre seçenekleri birlikte gelir).
// filters: sunucuya gönderilecek düz nesne (boş değerler gönderilmez).
export default function useRoomSearch(search, filters) {
  const [result, setResult] = useState({ total: 0, rooms: [], facets: {}, legacy: false })
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const filtersKey = JSON.stringify(filters)

  useEffect(() => {
    let active = true
    const timer = setTimeout(
      () => {
        searchPublicRooms(search.trim(), JSON.parse(filtersKey)).then(({ data, error: searchError }) => {
          if (!active) return
          if (searchError) {
            setError(getRoomErrorMessage(searchError, 'Lobiler yüklenemedi. Lütfen tekrar dene.'))
            setStatus('error')
            return
          }
          setResult(data)
          setError('')
          setStatus('ready')
        })
      },
      reloadToken === 0 && !search && filtersKey === '{}' ? 0 : 300,
    )

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [search, filtersKey, reloadToken])

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') reload()
    }, REFRESH_INTERVAL_MS)
    function handleVisibility() {
      if (document.visibilityState === 'visible') reload()
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [reload])

  return { ...result, status, error, reload }
}
