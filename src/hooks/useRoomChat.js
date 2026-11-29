import { useEffect, useRef, useState } from 'react'
import { fetchRoomMessages, sendRoomImageMessage, sendRoomMessage } from '../lib/chatApi'
import { getRoomErrorMessage } from '../lib/roomErrors'

// Bellekte tutulan en fazla mesaj sayısı (uzun oturumlarda liste sınırsız büyümesin).
const MAX_KEPT_MESSAGES = 200

// Numaraya göre birleştirir ve sıralar; aynı mesaj iki kez eklenmez.
function mergeMessages(current, incoming) {
  const byId = new Map(current.map((message) => [message.id, message]))
  for (const message of incoming) byId.set(message.id, message)
  return [...byId.values()].sort((a, b) => a.id - b.id).slice(-MAX_KEPT_MESSAGES)
}

function chatErrorMessage(error, fallback) {
  if (error?.code === 'PGRST202') {
    return 'Sohbet için veritabanı kurulumu tamamlanmamış. Lütfen daha sonra tekrar dene.'
  }
  return getRoomErrorMessage(error, fallback)
}

// Lobi sohbeti. Aynı lobi kanalındaki "chat_message" sinyalini ve bağlantı sinyalindeki son mesaj
// numarasını dinler (ayrı abonelik veya zamanlayıcı açmaz).
//
// "Son alınan numara" (lastId) yalnızca SUNUCU SORGUSUNUN döndürdüğü en büyük numaradır.
// Sunucu aynı lobide numaraları commit sırasıyla atadığı için bu numaradan küçük, henüz
// görülmemiş mesaj kalmaz. Kendi gönderdiğimiz mesaj listeye eklenir ama lastId'yi İLERLETMEZ;
// böylece araya girmiş başka mesajlar bir sonraki sorguda ("lastId'den sonrakiler") alınır.
//
// * İlk açılışta yalnızca son 50 mesaj alınır; sonra yalnızca lastId'den sonrakiler.
// * Gelen numara lastId'den küçük/eşitse sorgu yapılmaz.
// * Aynı anda tek sorgu çalışır; bu sırada gelen sinyaller tek bir ek sorguda birleştirilir.
// * Panel kapalıyken sorgu yapılmaz; açılınca kaçırılanlar tek sorguyla alınır.
// Bileşen lobi başına yeniden kurulur (RoomChat key={roomId}).
export default function useRoomChat({ roomId, subscribeChat, isOpen }) {
  const [loadStatus, setLoadStatus] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [messages, setMessages] = useState([])
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  const isOpenRef = useRef(isOpen)
  const onOpenRef = useRef(() => {})

  useEffect(() => {
    // Sorgu durumu bu effect çalışmasına özeldir: StrictMode'daki çift çalışma veya "Tekrar dene"
    // sonrasında eski bir isteğin sonucu yeni durumu bozamaz.
    let active = true
    let lastId = 0
    let loaded = false
    let fetching = false
    let pending = false
    let stale = false

    function applyResult(data) {
      if (!data.messages.length && !data.reset) return
      const newestId = data.messages.length ? data.messages[data.messages.length - 1].id : 0
      if (data.reset) {
        // Liste değiştirilir; bu sorgudan sonra eklenmiş kendi mesajlarımız korunur.
        setMessages((current) =>
          mergeMessages(
            data.messages,
            current.filter((message) => message.id > newestId),
          ),
        )
        lastId = Math.max(lastId, newestId)
      } else {
        setMessages((current) => mergeMessages(current, data.messages))
        lastId = Math.max(lastId, newestId)
      }
    }

    async function loadLatest() {
      if (fetching) return
      fetching = true
      const result = await fetchRoomMessages(roomId, null)
      fetching = false
      if (!active) return
      if (result.error) {
        setLoadError(chatErrorMessage(result.error, 'Mesajlar yüklenemedi. Lütfen tekrar dene.'))
        setLoadStatus('error')
        return
      }
      loaded = true
      stale = false
      applyResult(result.data)
      setLoadError('')
      setLoadStatus('ready')
      if (pending && isOpenRef.current) fetchNew()
    }

    async function fetchNew() {
      if (!loaded) return
      if (fetching) {
        pending = true
        return
      }
      fetching = true
      pending = false
      stale = false
      const result = await fetchRoomMessages(roomId, lastId)
      fetching = false
      if (!active) return
      // Sorgu başarısız olursa liste korunur; sonraki sinyal veya bağlantı sinyali tekrar dener.
      if (result.error) stale = true
      else applyResult(result.data)
      if (pending && isOpenRef.current) fetchNew()
    }

    // messageId: bilinen bir mesaj numarası; null: "kaçırılan mesaj var mı" kontrolü.
    function handleSignal(messageId) {
      if (messageId !== null && messageId <= lastId) return
      if (!isOpenRef.current) {
        stale = true
        return
      }
      if (!loaded) {
        // İlk yükleme sürüyor: bittikten sonra bir kez daha kontrol edilir.
        if (messageId !== null) pending = true
        return
      }
      fetchNew()
    }

    onOpenRef.current = () => {
      if (!loaded) loadLatest()
      else if (stale) fetchNew()
    }

    const unsubscribe = subscribeChat(handleSignal)
    if (isOpenRef.current) onOpenRef.current()

    return () => {
      active = false
      unsubscribe()
    }
  }, [roomId, subscribeChat, reloadToken])

  useEffect(() => {
    isOpenRef.current = isOpen
    if (isOpen) onOpenRef.current()
  }, [isOpen])

  // Mesaj sunucuya kaydedildikten sonra listeye eklenir (iyimser güncelleme yok).
  // lastId ilerletilmez: araya giren başka mesajlar, bu mesajın sinyaliyle (veya kaçırılırsa
  // bağlantı sinyalindeki son numarayla) tetiklenen sorguda alınır.
  // Dönen değer: { ok, errorCode } (fotoğraflı gönderimde hata koduna göre yükleme yenilenebilir).
  async function runSend(task) {
    if (sending) return { ok: false, errorCode: null }
    setSendError('')
    setSending(true)
    const { data, error } = await task()
    setSending(false)
    if (error) {
      setSendError(chatErrorMessage(error, 'Mesaj gönderilemedi. Lütfen tekrar dene.'))
      return { ok: false, errorCode: error.code === 'P0001' ? error.message : error.code }
    }
    setMessages((current) => mergeMessages(current, [data]))
    return { ok: true, errorCode: null }
  }

  async function send(body) {
    const result = await runSend(() => sendRoomMessage(roomId, body))
    return result.ok
  }

  // Fotoğraf (+ isteğe bağlı metin). imageId: yüklenmiş fotoğraf kaydı.
  const sendImage = (body, imageId) => runSend(() => sendRoomImageMessage(roomId, body, imageId))

  function retry() {
    setLoadStatus('loading')
    setLoadError('')
    setReloadToken((token) => token + 1)
  }

  return {
    loadStatus,
    loadError,
    messages,
    sending,
    sendError,
    send,
    sendImage,
    setSendError,
    retry,
    clearSendError: () => setSendError(''),
  }
}
