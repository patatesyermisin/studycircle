import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Card from '../../components/Card'
import UserAvatar from '../../components/UserAvatar'
import useImageAttachment from '../../hooks/useImageAttachment'
import useRoomChat from '../../hooks/useRoomChat'
import useUserProfile from '../../hooks/useUserProfile'
import { MESSAGE_MAX_LENGTH } from '../../lib/chatApi'
import { IMAGE_REUPLOAD_CODES } from '../../lib/chatImagesApi'
import { getRoomErrorMessage } from '../../lib/roomErrors'
import ChatImage from '../chat-images/ChatImage'
import { ImageAttachButton, ImageAttachPreview } from '../chat-images/ImageAttachControls'
import { useProfileViewer } from '../profile/profileViewer'
import './RoomChat.css'

// Kaydırma bu kadar piksel içinde alttaysa yeni mesajda otomatik olarak en alta inilir.
const STICK_TO_BOTTOM_PX = 80

const timeFormatter = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' })
const dateTimeFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

function formatMessageTime(iso) {
  const date = new Date(iso)
  const isToday = date.toDateString() === new Date().toDateString()
  return isToday ? timeFormatter.format(date) : dateTimeFormatter.format(date)
}

// Gönderen adı: profil önbelleğinden (güncel ad; ekrandayken otomatik yenilenir), yoksa mesajla gelen ad.
function MessageAuthor({ userId, fallbackName, onOpen }) {
  const profile = useUserProfile(userId)
  return (
    <button type="button" className="chat-message-author chat-message-author-button" onClick={onOpen}>
      {profile?.displayName || fallbackName}
      <span className="visually-hidden">: profili aç</span>
    </button>
  )
}

// Lobi sohbet paneli. Mesajlar düz metin olarak gösterilir (React metni HTML olarak yorumlamaz).
function RoomChat({ roomId, userId, subscribeChat, isOpen, onClose }) {
  const chat = useRoomChat({ roomId, subscribeChat, isOpen })
  const attachment = useImageAttachment({ scope: 'room', target: roomId, getErrorMessage: getRoomErrorMessage })
  const { openProfile } = useProfileViewer()
  const [draft, setDraft] = useState('')
  const listRef = useRef(null)
  const stickToBottomRef = useRef(true)
  const inputRef = useRef(null)

  // Yeni mesaj gelince kullanıcı zaten alttaysa en alta kaydırılır; yukarıda okuyorsa konumu korunur.
  useLayoutEffect(() => {
    const list = listRef.current
    if (list && stickToBottomRef.current) list.scrollTop = list.scrollHeight
  }, [chat.messages, isOpen])

  useEffect(() => {
    if (isOpen) inputRef.current?.focus({ preventScroll: true })
  }, [isOpen])

  function handleScroll() {
    const list = listRef.current
    if (!list) return
    stickToBottomRef.current = list.scrollHeight - list.scrollTop - list.clientHeight < STICK_TO_BOTTOM_PX
  }

  async function submit() {
    const text = draft.trim()
    if (chat.sending || attachment.busy) return

    // Fotoğraflı mesaj: önce yükle (daha önce yüklendiyse aynı yükleme), sonra gönder.
    if (attachment.hasImage) {
      stickToBottomRef.current = true
      const upload = await attachment.ensureUploaded()
      if (!upload) return
      const result = await chat.sendImage(text, upload.imageId)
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
    stickToBottomRef.current = true
    const sent = await chat.send(text)
    if (sent) setDraft('')
    inputRef.current?.focus()
  }

  function handleSubmit(event) {
    event.preventDefault()
    submit()
  }

  // Enter gönderir; Shift+Enter yeni satır. Türkçe/IME karakter birleştirmesi sırasında gönderilmez.
  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  if (!isOpen) return null

  const remaining = MESSAGE_MAX_LENGTH - draft.length

  return (
    <Card className="room-chat" aria-labelledby="room-chat-title">
      <div className="room-chat-header">
        <h2 id="room-chat-title" className="card-title">
          Lobi sohbeti
        </h2>
        <button type="button" className="room-link-button" onClick={onClose}>
          Sohbeti gizle
        </button>
      </div>

      <div
        ref={listRef}
        className="room-chat-list"
        onScroll={handleScroll}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Sohbet mesajları"
        tabIndex={0}
      >
        {chat.loadStatus === 'loading' && <p className="room-chat-status">Mesajlar yükleniyor…</p>}

        {chat.loadStatus === 'error' && (
          <div className="room-chat-status" role="alert">
            <p>{chat.loadError}</p>
            <button type="button" className="room-link-button" onClick={chat.retry}>
              Tekrar dene
            </button>
          </div>
        )}

        {chat.loadStatus === 'ready' && chat.messages.length === 0 && (
          <p className="room-chat-status">Henüz mesaj yok. İlk mesajı sen yazabilirsin.</p>
        )}

        {chat.messages.length > 0 && (
          <ol className="room-chat-messages">
            {chat.messages.map((message) => {
              const isMine = message.userId === userId
              return (
                <li key={message.id} className={`chat-message${isMine ? ' chat-message--mine' : ''}`}>
                  {!isMine && <UserAvatar userId={message.userId} name={message.displayName} size={32} lookup />}
                  <div className="chat-message-bubble">
                    <p className="chat-message-meta">
                      {isMine ? (
                        <span className="chat-message-author">Sen</span>
                      ) : (
                        <MessageAuthor
                          userId={message.userId}
                          fallbackName={message.displayName}
                          onOpen={() => openProfile(message.userId)}
                        />
                      )}
                      <time className="chat-message-time" dateTime={message.createdAt}>
                        {formatMessageTime(message.createdAt)}
                      </time>
                    </p>
                    {message.hasImage && (
                      <ChatImage
                        image={message.image}
                        label={isMine ? 'Gönderdiğin fotoğraf' : `${message.displayName} adlı kişinin fotoğrafı`}
                      />
                    )}
                    {message.body && <p className="chat-message-body">{message.body}</p>}
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </div>

      <form className="room-chat-form" onSubmit={handleSubmit}>
        <ImageAttachPreview attachment={attachment} />
        <label htmlFor="room-chat-input" className="visually-hidden">
          Mesajın
        </label>
        <textarea
          id="room-chat-input"
          ref={inputRef}
          className="room-chat-input"
          rows={2}
          maxLength={MESSAGE_MAX_LENGTH}
          placeholder={
            attachment.hasImage
              ? 'Fotoğraf için açıklama yaz (isteğe bağlı)…'
              : 'Mesaj yaz… (Enter: gönder, Shift+Enter: yeni satır)'
          }
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value)
            if (chat.sendError) chat.clearSendError()
          }}
          onKeyDown={handleKeyDown}
          aria-describedby="room-chat-counter"
          aria-invalid={chat.sendError ? 'true' : undefined}
        />
        <div className="room-chat-form-row">
          <span
            id="room-chat-counter"
            className={`room-chat-counter${remaining <= 50 ? ' room-chat-counter--low' : ''}`}
          >
            {remaining} karakter kaldı
          </span>
          <div className="room-chat-form-actions">
            <ImageAttachButton
              attachment={attachment}
              inputId="room-chat-image-input"
              disabled={chat.sending || chat.loadStatus !== 'ready'}
            />
            <button
              type="submit"
              className="room-button room-button--primary"
              disabled={
                chat.sending ||
                attachment.busy ||
                (!draft.trim() && !attachment.hasImage) ||
                chat.loadStatus !== 'ready'
              }
            >
              {attachment.status === 'uploading' ? 'Yükleniyor…' : chat.sending ? 'Gönderiliyor…' : 'Gönder'}
            </button>
          </div>
        </div>
        {chat.sendError && (
          <p className="room-chat-error" role="alert">
            {chat.sendError}
          </p>
        )}
      </form>
    </Card>
  )
}

export default RoomChat
