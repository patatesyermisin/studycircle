import { useCallback, useEffect, useRef, useState } from 'react'
import { getRoomErrorMessage, isRoomError } from '../lib/roomErrors'
import {
  createRoom as apiCreateRoom,
  endSession as apiEndSession,
  fetchMyRoom,
  fetchRoomState,
  joinPublicRoom as apiJoinPublicRoom,
  joinRoomWithCode as apiJoinRoomWithCode,
  leaveRoom as apiLeaveRoom,
  sendHeartbeat,
  startBreak as apiStartBreak,
  startFocus as apiStartFocus,
} from '../lib/roomsApi'
import { startOfLocalDay } from '../lib/studyTime'
import { supabase } from '../lib/supabaseClient'

// Sunucudaki zaman sınırlarıyla uyumlu olmalı (bkz. supabase/migrations/*_create_study_rooms.sql):
// oturum 150 sn, üyelik 10 dk sinyal gelmezse kapatılır.
const HEARTBEAT_INTERVAL_MS = 30000
const REALTIME_REFRESH_DELAY_MS = 400
// Hesaptan çıkarken lobiden ayrılma isteği en fazla bu kadar beklenir; bağlantı yoksa çıkış yine yapılır.
const SIGN_OUT_LEAVE_TIMEOUT_MS = 4000

const IDLE_STATE = {
  roomId: null,
  status: 'idle',
  statusSince: null,
  sessionId: null,
  lastSessionStatus: null,
  serverNow: null,
}

function localDayStartIso() {
  return new Date(startOfLocalDay(Date.now())).toISOString()
}

// Kullanıcının aktif lobisi, lobideki katılımcılar, canlı bağlantı ve kişisel çalışma oturumu.
// Uygulama kabuğunda bir kez kullanılır; böylece kullanıcı ana sayfaya geçse de
// bağlantı sinyali ve canlı durum devam eder. Kullanıcı değişince uygulama kabuğu yeniden
// kurulduğu için (App.jsx, key={user.id}) hook kullanıcı kimliğine ihtiyaç duymaz.
export default function useStudyRoom() {
  const [loadStatus, setLoadStatus] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [room, setRoom] = useState(null)
  const [members, setMembers] = useState([])
  const [myState, setMyState] = useState(IDLE_STATE)
  const [clockOffset, setClockOffset] = useState(0)
  const [liveStatus, setLiveStatus] = useState('connecting')
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)
  const [reloadToken, setReloadToken] = useState(0)
  const myStateRef = useRef(IDLE_STATE)
  const refreshRef = useRef(() => {})
  // Sohbet paneli aynı kanalı kullanır; ayrı abonelik açılmaz. Panel bu kümeye dinleyici ekler.
  const [chatListeners] = useState(() => new Set())
  const roomId = room?.id ?? null

  // messageId: lobide bilinen bir mesaj numarası (yeni mesaj sinyali veya heartbeat'teki son numara);
  // null ise "kaçırılmış olabilecek mesajları kontrol et" (kanal yeniden bağlandığında).
  const emitChat = useCallback(
    (messageId) => {
      chatListeners.forEach((listener) => listener(messageId))
    },
    [chatListeners],
  )

  const subscribeChat = useCallback(
    (listener) => {
      chatListeners.add(listener)
      return () => chatListeners.delete(listener)
    },
    [chatListeners],
  )

  const applyMyState = useCallback((next) => {
    if (!next) return
    const previous = myStateRef.current
    // Oturum bu sekme dışında "bağlantı koptu" nedeniyle kapatıldıysa kullanıcı bilgilendirilir.
    if (previous.status !== 'idle' && next.status === 'idle' && next.lastSessionStatus === 'interrupted') {
      setNotice(
        'Bağlantın bir süre kesildiği için çalışma oturumun son bağlantı anında sonlandırıldı. O ana kadarki süren kaydedildi.',
      )
    }
    myStateRef.current = next
    setMyState(next)
    if (next.serverNow) setClockOffset(Date.parse(next.serverNow) - Date.now())
  }, [])

  // Aktif lobiyi yükle (ilk açılış ve katılma/ayrılma sonrası).
  useEffect(() => {
    let active = true

    fetchMyRoom().then(({ data, error }) => {
      if (!active) return
      if (error) {
        setLoadError(getRoomErrorMessage(error, 'Lobi bilgilerin yüklenemedi. Lütfen tekrar dene.'))
        setLoadStatus('error')
        return
      }
      setRoom(data.room)
      if (!data.room) setMembers([])
      applyMyState(data.myState)
      setLoadError('')
      setLoadStatus('ready')
    })

    return () => {
      active = false
    }
  }, [reloadToken, applyMyState])

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])

  const refreshRoom = useCallback(async () => {
    if (!roomId) return
    const { data, error } = await fetchRoomState(roomId, localDayStartIso())

    if (error) {
      if (isRoomError(error, 'not_member')) {
        setNotice('Bu lobiden çıkarıldın. Bağlantın uzun süre kesilmiş olabilir.')
        reload()
      }
      return
    }

    setRoom(data.room)
    setMembers(data.members)
    applyMyState(data.myState)
  }, [roomId, applyMyState, reload])

  useEffect(() => {
    refreshRef.current = refreshRoom
  }, [refreshRoom])

  // Canlı kanal: veritabanı, lobide bir üyelik veya oturum değiştiğinde "room_changed" sinyali
  // gönderir (yalnızca lobi kimliği). Sinyal alınınca durum get_room_state ile yeniden okunur.
  // Yeni sohbet mesajında "chat_message" sinyali gelir (yalnızca mesaj numarası, içerik yok);
  // sohbet paneli yeni mesajları kendisi çeker.
  // Presence kullanılmaz; çevrim içi bilgisi sunucudaki bağlantı sinyalinden hesaplanır.
  useEffect(() => {
    if (!roomId || !supabase) return undefined

    let active = true
    let channel = null
    let refreshTimer = null
    let subscribedBefore = false

    const scheduleRefresh = () => {
      clearTimeout(refreshTimer)
      refreshTimer = setTimeout(() => refreshRef.current(), REALTIME_REFRESH_DELAY_MS)
    }

    async function connect() {
      // Özel kanal yetkilendirmesi için oturum token'ı Realtime istemcisine iletilir.
      await supabase.realtime.setAuth()
      if (!active) return
      setLiveStatus('connecting')
      // Canlı bağlantı kurulamasa bile katılımcılar ilk kez burada yüklenir.
      refreshRef.current()

      channel = supabase.channel(`room:${roomId}`, { config: { private: true } })

      channel
        .on('broadcast', { event: 'room_changed' }, scheduleRefresh)
        .on('broadcast', { event: 'chat_message' }, ({ payload }) => {
          const messageId = Number(payload?.message_id)
          emitChat(Number.isFinite(messageId) ? messageId : null)
        })
        .subscribe((state) => {
          if (!active) return
          if (state === 'SUBSCRIBED') {
            setLiveStatus('live')
            scheduleRefresh()
            // Kanal YENİDEN bağlandıysa arada kaçırılan mesajlar bir kez kontrol edilir.
            // İlk bağlantıda gerek yok: sohbet ilk açılışta son mesajları zaten yükler.
            if (subscribedBefore) emitChat(null)
            subscribedBefore = true
          } else if (state === 'CHANNEL_ERROR' || state === 'TIMED_OUT' || state === 'CLOSED') {
            setLiveStatus('offline')
          }
        })
    }

    connect()

    // Lobiden ayrılınca veya lobi değişince kanal hemen kapatılır.
    return () => {
      active = false
      clearTimeout(refreshTimer)
      if (channel) supabase.removeChannel(channel)
    }
  }, [roomId, emitChat])

  // Bağlantı sinyali: oturumun ve üyeliğin canlı tutulması. Sekme görünür olduğunda hemen gönderilir.
  useEffect(() => {
    if (!roomId) return undefined

    let active = true

    async function beat() {
      const { data, error } = await sendHeartbeat()
      if (!active || error) return
      if (!data.isMember) {
        setNotice('Bağlantın uzun süre kesildiği için lobiden çıkarıldın. Çalışma süren kaydedildi.')
        reload()
        return
      }
      applyMyState(data.myState)
      // Canlı bağlantı kurulamadıysa katılımcılar bu yolla düzenli güncellenir.
      refreshRef.current()
      // Sohbet için ayrı zamanlayıcı yoktur. Bağlantı sinyali lobinin son mesaj numarasını döndürür;
      // sohbet yalnızca bu numara elindekinden büyükse (sinyal kaçırıldıysa) yeni mesajları çeker.
      emitChat(data.lastMessageId ?? 0)
    }

    const intervalId = setInterval(beat, HEARTBEAT_INTERVAL_MS)

    function handleVisible() {
      if (document.visibilityState === 'visible') beat()
    }

    document.addEventListener('visibilitychange', handleVisible)
    window.addEventListener('online', beat)

    return () => {
      active = false
      clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisible)
      window.removeEventListener('online', beat)
    }
  }, [roomId, applyMyState, reload, emitChat])

  async function run(action, fallbackMessage) {
    setActionError('')
    setBusy(true)
    const { data, error } = await action()
    setBusy(false)
    if (error) {
      setActionError(getRoomErrorMessage(error, fallbackMessage))
      return null
    }
    return data ?? {}
  }

  async function createRoom(values) {
    const data = await run(() => apiCreateRoom(values), 'Lobi oluşturulamadı. Lütfen tekrar dene.')
    if (data) {
      setNotice('')
      reload()
    }
    return data
  }

  async function joinPublicRoom(id) {
    const data = await run(() => apiJoinPublicRoom(id), 'Lobiye katılınamadı. Lütfen tekrar dene.')
    if (data) {
      setNotice('')
      reload()
    }
    return Boolean(data)
  }

  async function joinWithCode(code) {
    const data = await run(() => apiJoinRoomWithCode(code), 'Lobiye katılınamadı. Lütfen tekrar dene.')
    if (data) {
      setNotice('')
      reload()
    }
    return Boolean(data)
  }

  async function leaveRoom() {
    const data = await run(apiLeaveRoom, 'Lobiden ayrılınamadı. Lütfen tekrar dene.')
    if (!data) return false
    setRoom(null)
    setMembers([])
    applyMyState({ ...IDLE_STATE, ...data, status: 'idle' })
    reload()
    return true
  }

  // Hesaptan bilinçli çıkışta: önce çalışma oturumu sunucuda bitirilir ve lobiden ayrılınır.
  // İstek başarısız olur veya zaman aşımına uğrarsa çıkış yine de devam eder; bu durumda oturum
  // bağlantı sinyali kesildiği için sunucuda son sinyal anında kapatılır (150 sn / 10 dk kuralı).
  async function leaveBeforeSignOut() {
    if (!roomId) return
    const timeout = new Promise((resolve) => {
      setTimeout(() => resolve({ error: { code: 'timeout' } }), SIGN_OUT_LEAVE_TIMEOUT_MS)
    })
    try {
      await Promise.race([apiLeaveRoom(), timeout])
    } catch {
      // Ağ hatası çıkışı engellemez.
    }
  }

  async function changeSession(action, fallbackMessage) {
    const data = await run(action, fallbackMessage)
    if (!data) return
    applyMyState(data)
    refreshRef.current()
  }

  const startFocus = () => changeSession(apiStartFocus, 'Çalışma başlatılamadı. Lütfen tekrar dene.')
  const startBreak = () => changeSession(apiStartBreak, 'Molaya geçilemedi. Lütfen tekrar dene.')
  const endSession = () => changeSession(apiEndSession, 'Oturum bitirilemedi. Lütfen tekrar dene.')

  return {
    loadStatus,
    loadError,
    room,
    members,
    myState,
    clockOffset,
    liveStatus,
    notice,
    actionError,
    busy,
    reload,
    createRoom,
    joinPublicRoom,
    joinWithCode,
    leaveRoom,
    leaveBeforeSignOut,
    startFocus,
    startBreak,
    endSession,
    subscribeChat,
    dismissNotice:() => setNotice(''),
    clearActionError: () => setActionError(''),
  }
}
