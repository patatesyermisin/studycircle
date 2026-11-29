import { useEffect, useRef, useState } from 'react'
import { fetchDmMessages, markDmRead, sendDm, sendDmImage, sendDmRoomInvite } from '../lib/dmApi'
import { getSocialErrorMessage } from '../lib/socialErrors'

function mergeMessages(current, incoming) {
  const byId = new Map(current.map((message) => [message.id, message]))
  for (const message of incoming) byId.set(message.id, message)
  return [...byId.values()].sort((a, b) => a.id - b.id)
}

// Bir arkadaşla konuşma. Lobi sohbetindeki (useRoomChat) mantıkla aynı:
// * "Son alınan numara" (lastId) yalnızca sunucu sorgusunun döndürdüğü en büyük numaradır. Sunucu
//   konuşma içinde numaraları commit sırasıyla atar (çift kilidi); bu nedenle "lastId'den sonrakiler"
//   sorgusu mesaj kaçırmaz. Kendi gönderdiğin mesaj listeye eklenir ama lastId'yi ilerletmez.
// * Açılışta son 50 mesaj; eski mesajlar "before" sayfalamasıyla 50'şer yüklenir.
// * Sinyal (dm_message) veya kurtarma ('resync') gelince yalnızca yeni mesajlar çekilir; aynı anda tek
//   sorgu çalışır, bu sırada gelen sinyaller tek ek sorguda birleşir. Aynı mesaj iki kez görünmez.
// * Konuşma için ayrı zamanlayıcı yoktur; kurtarma, uygulama genelindeki özet sorgusundan gelir.
// Bileşen konuşma başına yeniden kurulur (key = karşı tarafın kimliği).
// viewingLatest: kullanıcı konuşmanın en altında (en yeni mesaj ekranda) mı. Okundu işareti yalnızca
// bu durumda ve sekme görünürken gönderilir.
export default function useDmConversation({ otherUserId, currentUserId, subscribe, onRead, viewingLatest = true }) {
  const [status, setStatus] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [messages, setMessages] = useState([])
  const [info, setInfo] = useState({ conversationId: null, canSend: false, blockedByMe: false })
  const [hasMoreBefore, setHasMoreBefore] = useState(false)
  const [loadingOlder, setLoadingOlder] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  const apiRef = useRef({ fetchNew: () => {}, loadOlder: () => {} })
  const readRef = useRef({ markedId: 0 })

  useEffect(() => {
    let active = true
    let lastId = 0
    let oldestId = 0
    let loaded = false
    let fetching = false
    let pending = false
    let olderBusy = false
    let conversationId = null

    function applyInfo(data) {
      conversationId = data.conversationId ?? conversationId
      setInfo({ conversationId, canSend: data.canSend, blockedByMe: data.blockedByMe })
    }

    function trackRange(list) {
      if (!list.length) return
      lastId = Math.max(lastId, list[list.length - 1].id)
      oldestId = oldestId ? Math.min(oldestId, list[0].id) : list[0].id
    }

    async function loadLatest() {
      fetching = true
      const { data, error } = await fetchDmMessages(otherUserId)
      fetching = false
      if (!active) return
      if (error) {
        setLoadError(getSocialErrorMessage(error, 'Mesajlar yüklenemedi. Lütfen tekrar dene.'))
        setStatus('error')
        return
      }
      loaded = true
      applyInfo(data)
      trackRange(data.messages)
      readRef.current.markedId = Math.max(readRef.current.markedId, data.lastReadId)
      setMessages(data.messages)
      setHasMoreBefore(data.hasMoreBefore)
      setLoadError('')
      setStatus('ready')
      if (pending) fetchNew()
    }

    async function fetchNew() {
      if (!loaded) {
        pending = true
        return
      }
      if (fetching) {
        pending = true
        return
      }
      fetching = true
      pending = false
      const { data, error } = await fetchDmMessages(otherUserId, { afterId: lastId || null })
      fetching = false
      if (!active) return
      if (!error) {
        applyInfo(data)
        if (data.reset) {
          // 50'den fazla yeni mesaj: liste en yeni 50 ile değiştirilir; sonradan eklenen kendi mesajların korunur.
          const newestId = data.messages.length ? data.messages[data.messages.length - 1].id : 0
          lastId = 0
          oldestId = 0
          trackRange(data.messages)
          setMessages((current) => mergeMessages(data.messages, current.filter((m) => m.id > newestId)))
          setHasMoreBefore(data.hasMoreBefore)
        } else if (data.messages.length) {
          trackRange(data.messages)
          setMessages((current) => mergeMessages(current, data.messages))
        }
      }
      if (pending) fetchNew()
    }

    async function loadOlder() {
      if (!loaded || olderBusy || !oldestId) return
      olderBusy = true
      setLoadingOlder(true)
      const { data, error } = await fetchDmMessages(otherUserId, { beforeId: oldestId })
      olderBusy = false
      if (!active) return
      setLoadingOlder(false)
      if (error) return
      if (data.messages.length) {
        oldestId = Math.min(oldestId, data.messages[0].id)
        setMessages((current) => mergeMessages(current, data.messages))
      }
      setHasMoreBefore(data.hasMoreBefore)
    }

    function handleEvent(event) {
      if (event.type === 'resync') {
        fetchNew()
        return
      }
      if (event.type !== 'message') return
      // Başka bir konuşmanın sinyali. Konuşma henüz yoksa (ilk mesaj) numaraya göre kontrol edilir.
      if (conversationId && event.conversationId && event.conversationId !== conversationId) return
      if (Number.isFinite(event.messageId) && event.messageId <= lastId) return
      fetchNew()
    }

    apiRef.current = { fetchNew, loadOlder }
    const unsubscribe = subscribe(handleEvent)
    loadLatest()

    return () => {
      active = false
      unsubscribe()
    }
  }, [otherUserId, subscribe, reloadToken])

  // Okundu: konuşma gerçekten görüntülenirken (sekme görünür ve en yeni mesaj ekranda) en yeni
  // mesaja kadar işaretlenir. Mesaj göndermek okuma konumunu ilerletmez (sunucu da ilerletmez).
  // Konum yalnızca ileri gider (sunucu da geri gitmesine izin vermez); değişiklik yoksa istek yok.
  useEffect(() => {
    const newestId = messages.length ? messages[messages.length - 1].id : 0
    // Yalnızca karşı tarafın okunmamış mesajı varsa istek gönderilir (kendi mesajın zaten okunmuş sayılır).
    const newestIncomingId = messages.reduce(
      (max, message) => (message.senderId !== currentUserId && message.id > max ? message.id : max),
      0,
    )

    function markIfVisible() {
      if (!viewingLatest || document.visibilityState !== 'visible') return
      if (!newestIncomingId || newestIncomingId <= readRef.current.markedId) return
      readRef.current.markedId = newestId
      markDmRead(otherUserId, newestId).then(({ error }) => {
        if (!error) onRead?.()
      })
    }

    markIfVisible()
    document.addEventListener('visibilitychange', markIfVisible)
    return () => document.removeEventListener('visibilitychange', markIfVisible)
  }, [messages, otherUserId, currentUserId, onRead, viewingLatest])

  // Dönen değer: { ok, errorCode } (fotoğraflı gönderimde hata koduna göre yükleme yenilenebilir).
  async function runSend(task) {
    if (sending) return { ok: false, errorCode: null }
    setSendError('')
    setSending(true)
    const { data, error } = await task()
    setSending(false)
    if (error) {
      setSendError(getSocialErrorMessage(error, 'Mesaj gönderilemedi. Lütfen tekrar dene.'))
      const errorCode = error.code === 'P0001' ? error.message : error.code
      // Engel/arkadaşlık değiştiyse yazma alanının durumu güncellensin.
      if (errorCode === 'cannot_message') apiRef.current.fetchNew()
      return { ok: false, errorCode }
    }
    // lastId ilerletilmez: araya giren mesajlar sinyalle tetiklenen sorguda alınır.
    setMessages((current) => mergeMessages(current, [data.message]))
    if (!info.conversationId) setInfo((current) => ({ ...current, conversationId: data.conversationId }))
    return { ok: true, errorCode: null }
  }

  return {
    status,
    loadError,
    messages,
    ...info,
    hasMoreBefore,
    loadingOlder,
    sending,
    sendError,
    loadOlder: () => apiRef.current.loadOlder(),
    refresh: () => apiRef.current.fetchNew(),
    send: async (body) => (await runSend(() => sendDm(otherUserId, body))).ok,
    sendInvite: async () => (await runSend(() => sendDmRoomInvite(otherUserId))).ok,
    // Fotoğraf (+ isteğe bağlı metin); { ok, errorCode } döner.
    sendImage: (body, imageId) => runSend(() => sendDmImage(otherUserId, body, imageId)),
    clearSendError: () => setSendError(''),
    retry: () => {
      setStatus('loading')
      setReloadToken((token) => token + 1)
    },
  }
}
