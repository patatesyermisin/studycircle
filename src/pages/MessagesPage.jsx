import { useState } from 'react'
import Card from '../components/Card'
import ConversationList from '../features/messages/ConversationList'
import ConversationView from '../features/messages/ConversationView'
import useDmOverview from '../hooks/useDmOverview'
import '../features/rooms/rooms.css'
import '../features/rooms/RoomChat.css'
import '../features/messages/messages.css'
import './MessagesPage.css'

// Özel mesajlar: solda konuşma listesi, sağda konuşma. Mobilde ikisi arasında geçiş yapılır.
function MessagesPage({ currentUserId, dm, studyRoom, onNavigate, initialUserId = null }) {
  const overview = useDmOverview(dm.subscribe)
  const [selectedUserId, setSelectedUserId] = useState(initialUserId)

  return (
    <div className={`messages-page${selectedUserId ? ' messages-page--open' : ''}`}>
      <header className="messages-page-header">
        <h1 className="messages-page-title">Mesajlar</h1>
        <p className="messages-page-subtitle">
          Arkadaşlarınla birebir mesajlaş ve onları çalışma lobine davet et.
        </p>
      </header>

      {dm.liveStatus === 'offline' && (
        <p className="room-alert room-alert--info" role="status">
          Anlık bağlantı kurulamadı; yeni mesajlar birkaç dakikada bir kontrol ediliyor.
        </p>
      )}

      <div className="messages-layout">
        <Card className="messages-sidebar" aria-labelledby="messages-list-title">
          <h2 id="messages-list-title" className="card-title">
            Konuşmalar
          </h2>
          {/* Başlık ve alttaki bağlantı sabit kalır; yalnızca liste kendi içinde kayar. */}
          <div className="messages-sidebar-body">
            {overview.status === 'loading' && <p className="dm-status">Konuşmaların yükleniyor…</p>}
            {overview.status === 'error' && (
              <div className="room-alert room-alert--error" role="alert">
                <p>{overview.loadError}</p>
                <button type="button" className="room-button" onClick={overview.reload}>
                  Tekrar dene
                </button>
              </div>
            )}
            {overview.status === 'ready' && overview.conversations.length === 0 && (
              <p className="dm-status">
                Henüz bir konuşman yok. Arkadaşlar sayfasından veya bir arkadaşının profilinden "Mesaj gönder"
                ile başlayabilirsin.
              </p>
            )}
            {overview.conversations.length > 0 && (
              <ConversationList
                conversations={overview.conversations}
                selectedUserId={selectedUserId}
                onSelect={setSelectedUserId}
              />
            )}
          </div>
          <button type="button" className="room-link-button messages-friends-link" onClick={() => onNavigate('friends')}>
            Arkadaşlarına git
          </button>
        </Card>

        <Card className="messages-main">
          {selectedUserId ? (
            <ConversationView
              key={selectedUserId}
              otherUserId={selectedUserId}
              currentUserId={currentUserId}
              dm={dm}
              studyRoom={studyRoom}
              onNavigate={onNavigate}
              onBack={() => setSelectedUserId(null)}
            />
          ) : (
            <p className="dm-status messages-placeholder">Bir konuşma seç.</p>
          )}
        </Card>
      </div>
    </div>
  )
}

export default MessagesPage
