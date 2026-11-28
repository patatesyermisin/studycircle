import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchDmOverview } from '../lib/dmApi'
import { getSocialErrorMessage } from '../lib/socialErrors'

const EVENT_DEBOUNCE_MS = 500
const VISIBLE_REFRESH_GAP_MS = 30 * 1000

// Mesajlar sayfasındaki konuşma listesi (son mesaj özeti, okunmamış sayıları). Tek toplu sorgu.
// * Yalnızca Mesajlar sayfası açıkken çalışır. Kendi zamanlayıcısı yoktur: DM sinyallerinde
//   (art arda gelenler birleştirilir), kurtarma ('resync') olayında ve sekmeye dönünce yenilenir.
export default function useDmOverview(subscribe) {
  const [status, setStatus] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [conversations, setConversations] = useState([])
  const [reloadToken, setReloadToken] = useState(0)
  const refreshRef = useRef(() => {})

  useEffect(() => {
    let active = true
    let fetching = false
    let pending = false
    let timer = null
    let lastLoadedAt = 0

    async function load() {
      if (fetching) {
        pending = true
        return
      }
      fetching = true
      pending = false
      const { data, error } = await fetchDmOverview()
      fetching = false
      if (!active) return
      lastLoadedAt = Date.now()
      if (error) {
        setLoadError(getSocialErrorMessage(error, 'Konuşmaların yüklenemedi. Lütfen tekrar dene.'))
        setStatus((current) => (current === 'ready' ? 'ready' : 'error'))
      } else {
        setConversations(data)
        setLoadError('')
        setStatus('ready')
      }
      if (pending) load()
    }

    function schedule() {
      clearTimeout(timer)
      timer = setTimeout(load, EVENT_DEBOUNCE_MS)
    }

    function handleVisible() {
      if (document.visibilityState === 'visible' && Date.now() - lastLoadedAt >= VISIBLE_REFRESH_GAP_MS) load()
    }

    refreshRef.current = schedule
    const unsubscribe = subscribe(() => schedule())
    document.addEventListener('visibilitychange', handleVisible)
    load()

    return () => {
      active = false
      clearTimeout(timer)
      unsubscribe()
      document.removeEventListener('visibilitychange', handleVisible)
    }
  }, [subscribe, reloadToken])

  const refresh = useCallback(() => refreshRef.current(), [])
  const reload = useCallback(() => {
    setStatus('loading')
    setReloadToken((token) => token + 1)
  }, [])

  return { status, loadError, conversations, refresh, reload }
}
