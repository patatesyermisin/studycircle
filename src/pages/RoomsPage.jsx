import { useState } from 'react'
import usePublicRooms from '../hooks/usePublicRooms'
import CreateRoomForm from '../features/rooms/CreateRoomForm'
import JoinByCodeForm from '../features/rooms/JoinByCodeForm'
import RoomList from '../features/rooms/RoomList'
import RoomView from '../features/rooms/RoomView'
import '../features/rooms/rooms.css'
import './RoomsPage.css'

function LobbyBrowser({ studyRoom, initialSearch }) {
  const [search, setSearch] = useState(initialSearch)
  const publicRooms = usePublicRooms(search)
  const { busy } = studyRoom

  async function handleJoin(roomId) {
    const joined = await studyRoom.joinPublicRoom(roomId)
    // Dolu veya kapanmış lobi gibi hatalarda liste güncellenir.
    if (!joined) publicRooms.reload()
  }

  return (
    <div className="rooms-page">
      <header className="rooms-page-header">
        <h1 className="rooms-page-title">Çalışma Odaları</h1>
        <p className="rooms-page-subtitle">
          Bir lobiye katıl, kendi sayacını başlat ve birlikte çalıştığın kişileri canlı gör.
        </p>
      </header>

      {studyRoom.notice && (
        <div className="room-alert room-alert--info" role="status">
          <p>{studyRoom.notice}</p>
          <button type="button" className="room-link-button" onClick={studyRoom.dismissNotice}>
            Kapat
          </button>
        </div>
      )}

      {studyRoom.actionError && (
        <p className="room-alert room-alert--error" role="alert">
          {studyRoom.actionError}
        </p>
      )}

      <div className="rooms-page-grid">
        <RoomList
          rooms={publicRooms.rooms}
          status={publicRooms.status}
          error={publicRooms.error}
          search={search}
          onSearchChange={setSearch}
          onRetry={publicRooms.reload}
          onJoin={handleJoin}
          joinDisabled={busy}
        />
        <div className="rooms-page-side">
          <CreateRoomForm disabled={busy} onCreate={studyRoom.createRoom} />
          <JoinByCodeForm disabled={busy} onJoin={studyRoom.joinWithCode} />
        </div>
      </div>
    </div>
  )
}

function RoomsPage({ userId, studyRoom, initialSearch = '' }) {
  if (studyRoom.loadStatus === 'loading') {
    return (
      <p className="rooms-page-status" role="status">
        Lobi bilgilerin yükleniyor…
      </p>
    )
  }

  if (studyRoom.loadStatus === 'error') {
    return (
      <div className="room-alert room-alert--error rooms-page-status" role="alert">
        <p>{studyRoom.loadError}</p>
        <button type="button" className="room-button" onClick={studyRoom.reload}>
          Tekrar dene
        </button>
      </div>
    )
  }

  if (studyRoom.room) return <RoomView userId={userId} studyRoom={studyRoom} />

  return <LobbyBrowser studyRoom={studyRoom} initialSearch={initialSearch} />
}

export default RoomsPage
