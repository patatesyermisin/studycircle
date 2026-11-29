import { useLayoutEffect, useRef, useState } from 'react'
import UserAvatar from '../../components/UserAvatar'
import useDmConversation from '../../hooks/useDmConversation'
import useImageAttachment from '../../hooks/useImageAttachment'
import useUserProfile from '../../hooks/useUserProfile'
import { IMAGE_REUPLOAD_CODES } from '../../lib/chatImagesApi'
import { DM_MAX_LENGTH, blockUser, unblockUser } from '../../lib/dmApi'
import { getSocialErrorMessage } from '../../lib/socialErrors'
import ChatImage from '../chat-images/ChatImage'
import { ImageAttachButton, ImageAttachPreview } from '../chat-images/ImageAttachControls'
import { useProfileViewer } from '../profile/profileViewer'
import ReportDialog from '../safety/ReportDialog'
import RoomInviteCard from './RoomInviteCard'

const STICK_TO_BOTTOM_PX = 80
const timeFormatter = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' })
const dayFormatter = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })

function dayLabel(date) {
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return 'Bugün'
  if (date.toDateString() === yesterday.toDateString()) return 'Dün'
  return dayFormatter.format(date)
}

// Bir arkadaşla bire bir konuşma. Mesajlar düz metin olarak gösterilir (HTML yorumlanmaz).
function ConversationView({ otherUserId, currentUserId, dm, studyRoom, onNavigate, onBack }) {
  // Kullanıcı en alttaysa en yeni mesaj ekrandadır; okundu işareti yalnızca bu durumda gönderilir.
  const [atBottom, setAtBottom] = useState(true)
  const conversation = useDmConversation({
    otherUserId,
    currentUserId,
    subscribe: dm.subscribe,
    onRead: dm.refreshUnread,
    viewingLatest: atBottom,
  })
  const other = useUserProfile(otherUserId)
  const attachment = useImageAttachment({ scope: 'dm', target: otherUserId, getErrorMessage: getSocialErrorMessage })
  const { openProfile } = useProfileViewer()
  const [draft, setDraft] = useState('')
  const [report, setReport] = useState(null) // { messageId } | null
  const [blockBusy, setBlockBusy] = useState(false)
  const [blockError, setBlockError] = useState('')
  const listRef = useRef(null)
  const inputRef = useRef(null)
  // stick: kullanıcı en altta mı. firstId/scrollHeight: önceki çizimdeki ilk mesaj ve liste yüksekliği
  // (eski mesajlar başa eklendiğinde görünen mesajın yerinde kalması için).
  const scrollRef = useRef({ stick: true, firstId: null, scrollHeight: 0 })

  const otherName = other?.displayName ?? 'Arkadaşın'
  const canInvite = conversation.canSend && studyRoom.room?.visibility === 'public'

  // Kaydırma (yalnızca mesaj listesi kayar):
  // * İlk açılışta ve kullanıcı en alttayken yeni mesaj gelince en alta inilir.
  // * Kullanıcı yukarıda eski mesajları okuyorsa konum değişmez.
  // * Eski mesajlar başa eklenince (ilk mesaj daha eski bir mesaj olunca) eklenen yükseklik kadar
  //   kaydırılır; görünen mesaj yerinde kalır. Boş dönen yüklemede hiçbir şey değişmez.
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const state = scrollRef.current
    const firstId = conversation.messages.length ? conversation.messages[0].id : null
    const prepended = state.firstId !== null && firstId !== null && firstId < state.firstId

    if (prepended) {
      list.scrollTop += list.scrollHeight - state.scrollHeight
    } else if (state.stick) {
      list.scrollTop = list.scrollHeight
    }

    state.firstId = firstId
    state.scrollHeight = list.scrollHeight
  }, [conversation.messages])

  function handleScroll() {
    const list = listRef.current
    if (!list) return
    const stick = list.scrollHeight - list.scrollTop - list.clientHeight < STICK_TO_BOTTOM_PX
    scrollRef.current.stick = stick
    scrollRef.current.scrollHeight = list.scrollHeight
    // Yalnızca değişince güncellenir (her kaydırma olayında yeniden çizim olmaz).
    setAtBottom((current) => (current === stick ? current : stick))
  }

  function handleLoadOlder() {
    const list = listRef.current
    // Başa ekleme öncesi yükseklik (yükleme sırasında boyut değişmiş olabilir).
    if (list) scrollRef.current.scrollHeight = list.scrollHeight
    conversation.loadOlder()
  }

  async function submit() {
    const text = draft.trim()
    if (conversation.sending || attachment.busy || !conversation.canSend) return

    // Fotoğraflı mesaj: önce yükle (daha önce yüklendiyse aynı yükleme), sonra gönder.
    if (attachment.hasImage) {
      scrollRef.current.stick = true
      const upload = await attachment.ensureUploaded()
      if (!upload) return
      const result = await conversation.sendImage(text, upload.imageId)
      if (result.ok) {
        attachment.clearAfterSend()
        setDraft('')
      } else if (IMAGE_REUPLOAD_CODES.has(result.errorCode)) {
        attachment.resetUpload()
      }
      inputRef.current?.focus()
      return
    }

    if (!text) return
    scrollRef.current.stick = true
    const sent = await conversation.send(text)
    if (sent) setDraft('')
    inputRef.current?.focus()
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  async function handleInvite() {
    scrollRef.current.stick = true
    await conversation.sendInvite()
  }

  async function handleJoin(roomId) {
    await studyRoom.joinPublicRoom(roomId)
    // Başarılıysa lobi ekranı, değilse (dolu, kapanmış, başka lobidesin) lobi listesi ve hata mesajı açılır.
    onNavigate('rooms')
  }

  async function toggleBlock() {
    const blocking = !conversation.blockedByMe
    if (
      blocking &&
      !window.confirm(
        `${otherName} engellensin mi? Arkadaşlığınız ve bekleyen istekler kaldırılır; birbirinize mesaj ve istek gönderemezsiniz.`,
      )
    ) {
      return
    }
    setBlockError('')
    setBlockBusy(true)
    const { error } = blocking ? await blockUser(otherUserId) : await unblockUser(otherUserId)
    setBlockBusy(false)
    if (error) setBlockError(getSocialErrorMessage(error, 'İşlem tamamlanamadı. Lütfen tekrar dene.'))
    conversation.refresh()
  }

  const remaining = DM_MAX_LENGTH - draft.length
  // Tarih ayırıcısı: önceki mesajdan farklı bir günse gösterilir.
  const rows = conversation.messages.map((message, index) => {
    const date = new Date(message.createdAt)
    const previous = conversation.messages[index - 1]
    const showDay = !previous || new Date(previous.createdAt).toDateString() !== date.toDateString()
    return { message, date, showDay }
  })

  return (
    <section className="dm-conversation" aria-labelledby="dm-conversation-title">
      <header className="dm-conversation-header">
        {onBack && (
          <button type="button" className="room-link-button dm-back" onClick={onBack}>
            ← Konuşmalar
          </button>
        )}
        <UserAvatar userId={otherUserId} name={otherName} size={40} lookup />
        <div className="dm-conversation-names">
          <button
            type="button"
            id="dm-conversation-title"
            className="dm-conversation-name"
            onClick={() => openProfile(otherUserId)}
          >
            {otherName}
            <span className="visually-hidden">: profili aç</span>
          </button>
          {other?.username && <span className="dm-conversation-username">@{other.username}</span>}
        </div>
        <div className="dm-conversation-actions">
          <button type="button" className="room-link-button" onClick={() => setReport({ messageId: null })}>
            Şikâyet et
          </button>
          <button type="button" className="room-link-button" disabled={blockBusy} onClick={toggleBlock}>
            {conversation.blockedByMe ? 'Engeli kaldır' : 'Engelle'}
          </button>
        </div>
      </header>

      {blockError && (
        <p className="room-alert room-alert--error" role="alert">
          {blockError}
        </p>
      )}

      <div
        ref={listRef}
        className="dm-messages"
        onScroll={handleScroll}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label={`${otherName} ile mesajlar`}
        tabIndex={0}
      >
        {conversation.status === 'loading' && <p className="dm-status">Mesajlar yükleniyor…</p>}
        {conversation.status === 'error' && (
          <div className="dm-status" role="alert">
            <p>{conversation.loadError}</p>
            <button type="button" className="room-link-button" onClick={conversation.retry}>
              Tekrar dene
            </button>
          </div>
        )}
        {conversation.status === 'ready' && conversation.messages.length === 0 && (
          <p className="dm-status">Henüz mesaj yok. İlk mesajı sen gönder.</p>
        )}

        {conversation.hasMoreBefore && conversation.messages.length > 0 && (
          <button
            type="button"
            className="room-link-button dm-load-older"
            disabled={conversation.loadingOlder}
            onClick={handleLoadOlder}
          >
            {conversation.loadingOlder ? 'Yükleniyor…' : 'Daha eski mesajları yükle'}
          </button>
        )}

        {conversation.messages.length > 0 && (
          <ol className="dm-message-list">
            {rows.map(({ message, date, showDay }) => {
              const isMine = message.senderId === currentUserId
              return (
                <li key={message.id} className="dm-message-row">
                  {showDay && (
                    <p className="dm-day-separator">
                      <span>{dayLabel(date)}</span>
                    </p>
                  )}
                  <div className={`dm-message${isMine ? ' dm-message--mine' : ''}`}>
                    <div className="dm-bubble">
                      {message.kind === 'room_invite' ? (
                        <RoomInviteCard
                          room={message.room}
                          isMine={isMine}
                          studyRoom={studyRoom}
                          onJoin={handleJoin}
                          onOpenRooms={() => onNavigate('rooms')}
                        />
                      ) : (
                        <>
                          {message.hasImage && (
                            <ChatImage
                              image={message.image}
                              label={isMine ? 'Gönderdiğin fotoğraf' : `${otherName} adlı kişinin fotoğrafı`}
                            />
                          )}
                          {message.body && <p className="dm-body">{message.body}</p>}
                        </>
                      )}
                      <p className="dm-meta">
                        <time dateTime={message.createdAt}>{timeFormatter.format(date)}</time>
                        {!isMine && (
                          <button
                            type="button"
                            className="dm-report-button"
                            onClick={() => setReport({ messageId: message.id })}
                          >
                            Şikâyet et<span className="visually-hidden">: bu mesaj</span>
                          </button>
                        )}
                      </p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </div>

      {conversation.status === 'ready' && !conversation.canSend ? (
        <p className="dm-readonly" role="status">
          {conversation.blockedByMe
            ? 'Bu kişiyi engelledin. Geçmiş mesajlar salt okunur.'
            : 'Bu kişiyle şu an mesajlaşamazsın (arkadaş değilsiniz). Geçmiş mesajlar salt okunur.'}
        </p>
      ) : (
        <form
          className="dm-composer"
          onSubmit={(event) => {
            event.preventDefault()
            submit()
          }}
        >
          <ImageAttachPreview attachment={attachment} />
          <label htmlFor="dm-input" className="visually-hidden">
            Mesajın
          </label>
          <textarea
            id="dm-input"
            ref={inputRef}
            className="room-chat-input"
            rows={2}
            maxLength={DM_MAX_LENGTH}
            placeholder={
              attachment.hasImage
                ? 'Fotoğraf için açıklama yaz (isteğe bağlı)…'
                : 'Mesaj yaz… (Enter: gönder, Shift+Enter: yeni satır)'
            }
            value={draft}
            disabled={conversation.status !== 'ready'}
            onChange={(event) => {
              setDraft(event.target.value)
              if (conversation.sendError) conversation.clearSendError()
            }}
            onKeyDown={handleKeyDown}
            aria-describedby="dm-counter"
          />
          <div className="dm-composer-row">
            <span id="dm-counter" className="room-chat-counter">
              {remaining} karakter kaldı
            </span>
            <div className="dm-composer-actions">
              <ImageAttachButton
                attachment={attachment}
                inputId="dm-image-input"
                disabled={conversation.sending || conversation.status !== 'ready'}
              />
              {canInvite && (
                <button type="button" className="room-button" disabled={conversation.sending} onClick={handleInvite}>
                  Lobime davet et
                </button>
              )}
              <button
                type="submit"
                className="room-button room-button--primary"
                disabled={
                  conversation.sending ||
                  attachment.busy ||
                  (!draft.trim() && !attachment.hasImage) ||
                  conversation.status !== 'ready'
                }
              >
                {attachment.status === 'uploading'
                  ? 'Yükleniyor…'
                  : conversation.sending
                    ? 'Gönderiliyor…'
                    : 'Gönder'}
              </button>
            </div>
          </div>
          {conversation.sendError && (
            <p className="room-chat-error" role="alert">
              {conversation.sendError}
            </p>
          )}
        </form>
      )}

      {report && (
        <ReportDialog
          userId={otherUserId}
          displayName={otherName}
          messageId={report.messageId}
          onClose={() => setReport(null)}
        />
      )}
    </section>
  )
}

export default ConversationView
