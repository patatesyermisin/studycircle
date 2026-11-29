import UserAvatar from '../../components/UserAvatar'

const timeFormatter = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' })
const dateFormatter = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' })

function formatListTime(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  return date.toDateString() === new Date().toDateString() ? timeFormatter.format(date) : dateFormatter.format(date)
}

function previewText(lastMessage) {
  if (!lastMessage) return ''
  const prefix = lastMessage.fromMe ? 'Sen: ' : ''
  if (lastMessage.kind === 'room_invite') return `${prefix}Lobi daveti`
  if (lastMessage.hasImage) return `${prefix}Fotoğraf${lastMessage.preview ? ` · ${lastMessage.preview}` : ''}`
  return `${prefix}${lastMessage.preview ?? ''}`
}

// Konuşma listesi: avatar, ad, son mesaj özeti, saat, okunmamış sayısı.
function ConversationList({ conversations, selectedUserId, onSelect }) {
  return (
    <ul className="dm-list">
      {conversations.map((conversation) => {
        const { user } = conversation
        const selected = user.id === selectedUserId
        return (
          <li key={conversation.conversationId}>
            <button
              type="button"
              className={`dm-list-item${selected ? ' dm-list-item--selected' : ''}`}
              aria-current={selected ? 'true' : undefined}
              onClick={() => onSelect(user.id)}
            >
              <UserAvatar
                userId={user.id}
                name={user.displayName}
                avatarKey={user.avatarKey}
                avatarPath={user.avatarPath}
                size={44}
              />
              <span className="dm-list-text">
                <span className="dm-list-top">
                  <span className="dm-list-name">{user.displayName}</span>
                  <span className="dm-list-time">{formatListTime(conversation.lastMessage?.createdAt)}</span>
                </span>
                <span className="dm-list-preview">{previewText(conversation.lastMessage)}</span>
              </span>
              {conversation.unreadCount > 0 && (
                <span className="dm-unread-badge">
                  {conversation.unreadCount >= 99 ? '99+' : conversation.unreadCount}
                  <span className="visually-hidden"> okunmamış mesaj</span>
                </span>
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default ConversationList
