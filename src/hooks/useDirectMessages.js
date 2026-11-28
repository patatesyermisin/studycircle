import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchDmUnreadSummary } from '../lib/dmApi'
import { supabase } from '../lib/supabaseClient'

// Kurtarma: kaçırılmış sinyaller için sekme görünürken bu aralıkla tek bir hafif özet sorgusu.
const RECOVERY_INTERVAL_MS = 2 * 60 * 1000
// Sekmeye dönünce, son özetten bu kadar süre geçtiyse hemen kontrol edilir.
const VISIBLE_REFRESH_GAP_MS = 30 * 1000
// Art arda gelen sinyaller tek özet sorgusunda birleştirilir.
const SUMMARY_DEBOUNCE_MS = 400

// Özel mesaj bildirimleri. Uygulama kabuğunda bir kez kullanılır (App.jsx); yeni bir yerde tekrar
// çağrılmamalı. Kullanıcı değişince/çıkış yapınca kabuk yeniden kurulur ve kanal, zamanlayıcı ve
// dinleyiciler temizlenir.
// * Kullanıcı başına TEK özel Realtime kanalı: "user:<id>". Her arkadaş/konuşma için kanal açılmaz.
// * Sinyaller içerik taşımaz: "dm_message" {conversation_id, message_id}, "dm_read" {conversation_id}.
// * Okunmamış toplamı ve "etkinlik anahtarı" get_dm_unread_summary ile alınır.
// * Ekranlar subscribe() ile olayları dinler: { type: 'message' | 'read' | 'resync', ... }.
//   'resync': kanal yeniden bağlandı veya kurtarma sorgusu bir değişiklik buldu; açık ekranlar
//   (konuşma: kendi son numarasından sonrakiler, liste: yeniden) eksikleri çeker.
// * Kurtarma kararı global "en yeni mesaj numarası"na DEĞİL, etkinlik anahtarına göre verilir:
//   farklı konuşmalarda commit sırası farklı olabildiği için küçük numaralı bir mesaj global en
//   büyük numarayı değiştirmeden gelebilir; anahtar ise herhangi bir konuşmaya yeni mesaj gelince
//   mutlaka değişir. Anahtar yalnızca kurtarma kontrollerinde (açılış, 2 dk'lık kontrol, sekmeye dönüş,
//   yeniden bağlanma) karşılaştırılır; sinyalle tetiklenen özetler rozet içindir. Böylece sinyaller
//   çalışırken bile kaçırılan bir mesaj en geç bir sonraki kurtarma kontrolünde alınır.
export default function useDirectMessages(userId) {
  const [unreadTotal, setUnreadTotal] = useState(0)
  const [liveStatus, setLiveStatus] = useState('connecting')
  const [listeners] = useState(() => new Set())
  const refreshRef = useRef(() => {})

  const emit = useCallback((event) => listeners.forEach((listener) => listener(event)), [listeners])

  const subscribe = useCallback(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    [listeners],
  )

  useEffect(() => {
    if (!userId || !supabase) return undefined

    let active = true
    let channel = null
    let fetching = false
    let pending = false
    let debounceTimer = null
    let lastSummaryAt = 0
    // Son kurtarma kontrolündeki etkinlik anahtarı (null: henüz temel alınmadı).
    let recoveryKey = null
    let pendingRecovery = false
    let subscribedBefore = false

    // recovery = true: kurtarma kontrolü (anahtar karşılaştırılır). false: sinyalle tetiklenen rozet güncellemesi.
    async function loadSummary(recovery = false) {
      if (recovery) pendingRecovery = true
      if (fetching) {
        pending = true
        return
      }
      const isRecovery = pendingRecovery
      fetching = true
      pending = false
      pendingRecovery = false
      const { data, error } = await fetchDmUnreadSummary()
      fetching = false
      if (!active) return
      lastSummaryAt = Date.now()
      if (!error) {
        setUnreadTotal(data.totalUnread)
        if (isRecovery) {
          // Son kurtarma kontrolünden beri herhangi bir konuşmada değişiklik olduysa açık ekranlar
          // eksikleri çeker (en fazla bir ek sorgu; sinyaller çalışıyorsa sonuç boş döner).
          if (recoveryKey !== null && data.activityKey !== recoveryKey) emit({ type: 'resync' })
          recoveryKey = data.activityKey
        }
      } else if (isRecovery) {
        pendingRecovery = true
      }
      if (pending || (pendingRecovery && !error)) loadSummary()
    }

    function scheduleSummary() {
      clearTimeout(debounceTimer)
      debounceTimer = setTimeout(() => loadSummary(false), SUMMARY_DEBOUNCE_MS)
    }

    refreshRef.current = scheduleSummary

    async function connect() {
      // Özel kanal yetkilendirmesi için oturum token'ı Realtime istemcisine iletilir.
      await supabase.realtime.setAuth()
      if (!active) return
      // Açılış: rozet + kurtarma için temel anahtar.
      loadSummary(true)

      channel = supabase.channel(`user:${userId}`, { config: { private: true } })
      channel
        .on('broadcast', { event: 'dm_message' }, ({ payload }) => {
          const messageId = Number(payload?.message_id)
          emit({ type: 'message', conversationId: payload?.conversation_id ?? null, messageId })
          scheduleSummary()
        })
        .on('broadcast', { event: 'dm_read' }, ({ payload }) => {
          emit({ type: 'read', conversationId: payload?.conversation_id ?? null })
          scheduleSummary()
        })
        .subscribe((state) => {
          if (!active) return
          if (state === 'SUBSCRIBED') {
            setLiveStatus('live')
            // Yeniden bağlanınca (ilk bağlantıda değil) kurtarma kontrolü: anahtar değiştiyse
            // açık ekranlar arada kaçırılan mesajları çeker.
            if (subscribedBefore) loadSummary(true)
            subscribedBefore = true
          } else if (state === 'CHANNEL_ERROR' || state === 'TIMED_OUT' || state === 'CLOSED') {
            setLiveStatus('offline')
          }
        })
    }

    connect()

    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') loadSummary(true)
    }, RECOVERY_INTERVAL_MS)

    function handleVisible() {
      if (document.visibilityState !== 'visible') return
      if (Date.now() - lastSummaryAt >= VISIBLE_REFRESH_GAP_MS) loadSummary(true)
    }
    document.addEventListener('visibilitychange', handleVisible)

    return () => {
      active = false
      clearTimeout(debounceTimer)
      clearInterval(intervalId)
      document.removeEventListener('visibilitychange', handleVisible)
      if (channel) supabase.removeChannel(channel)
      refreshRef.current = () => {}
    }
  }, [userId, emit])

  // Okundu işaretinden sonra rozeti hemen güncellemek için (sinyal gelmese bile).
  const refreshUnread = useCallback(() => refreshRef.current(), [])

  return { unreadTotal, liveStatus, subscribe, refreshUnread }
}
