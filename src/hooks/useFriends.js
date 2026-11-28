import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchFriendsOverview, runFriendAction } from '../lib/friendsApi'
import { getSocialErrorMessage } from '../lib/socialErrors'

// Arkadaş durumları için periyodik yenileme aralığı.
const POLL_INTERVAL_MS = 60000
// Sekmeye dönülünce, son yüklemeden bu kadar süre geçtiyse hemen yenilenir (hızlı sekme geçişlerinde
// gereksiz sorgu olmaz).
const VISIBLE_REFRESH_GAP_MS = 30000

const EMPTY = { friends: [], incoming: [], outgoing: [] }

// Arkadaşlar, gelen ve giden istekler: tek toplu sorgu (get_friends_overview).
// * poll = true (Arkadaşlar sayfası ve ana sayfa kartı): sekme görünürken 60 sn'de bir yenilenir;
//   sekme gizliyken sorgu yok; sekmeye dönülünce gerekirse hemen yenilenir.
// * poll = false: yalnızca açılışta bir kez yüklenir.
// Hook'u kullanan bileşen kapanınca zamanlayıcı ve dinleyici kaldırılır; hiçbir sorgu yapılmaz.
// Ana sayfa ve Arkadaşlar sayfası aynı anda açık olmadığı için en fazla bir yenileme döngüsü çalışır.
// Her arkadaş için ayrı sorgu veya kanal yoktur. Yanıt profil önbelleğini de tazeler (lobi/sohbet avatarları).
export default function useFriends({ poll = false } = {}) {
  const [status, setStatus] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [overview, setOverview] = useState(EMPTY)
  const [pendingIds, setPendingIds] = useState([])
  const [actionError, setActionError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const refreshRef = useRef(() => {})

  useEffect(() => {
    let active = true
    let fetching = false
    let lastLoadedAt = 0

    async function load() {
      if (fetching) return
      fetching = true
      const { data, error } = await fetchFriendsOverview()
      fetching = false
      if (!active) return
      lastLoadedAt = Date.now()
      if (error) {
        setLoadError(getSocialErrorMessage(error, 'Arkadaş listen yüklenemedi. Lütfen tekrar dene.'))
        setStatus('error')
        return
      }
      setOverview(data)
      setLoadError('')
      setStatus('ready')
    }

    refreshRef.current = load
    load()

    if (!poll) {
      return () => {
        active = false
      }
    }

    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') load()
    }, POLL_INTERVAL_MS)

    function handleVisible() {
      if (document.visibilityState !== 'visible') return
      if (Date.now() - lastLoadedAt >= VISIBLE_REFRESH_GAP_MS) load()
    }
    document.addEventListener('visibilitychange', handleVisible)

    return () => {
      active = false
      clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisible)
    }
  }, [poll, reloadToken])

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])
  const refresh = useCallback(() => refreshRef.current(), [])

  // İşlem sunucu onayından sonra listeye yansır (iyimser güncelleme yok).
  async function act(action, userId) {
    setActionError('')
    setPendingIds((ids) => [...ids, userId])
    const { error } = await runFriendAction(action, userId)
    setPendingIds((ids) => ids.filter((id) => id !== userId))
    if (error) {
      setActionError(getSocialErrorMessage(error, 'İşlem tamamlanamadı. Lütfen tekrar dene.'))
    }
    refreshRef.current()
    return !error
  }

  return {
    status,
    loadError,
    ...overview,
    pendingIds,
    actionError,
    act,
    reload,
    refresh,
    clearActionError: () => setActionError(''),
  }
}
