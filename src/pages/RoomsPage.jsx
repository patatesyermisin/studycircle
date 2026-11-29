import { useMemo, useState } from 'react'
import useRoomSearch from '../hooks/useRoomSearch'
import { EMPTY_FILTERS, toServerFilters } from '../lib/roomFilters'
import CreateRoomForm from '../features/rooms/CreateRoomForm'
import JoinByCodeForm from '../features/rooms/JoinByCodeForm'
import RoomList from '../features/rooms/RoomList'
import RoomView from '../features/rooms/RoomView'
import '../features/rooms/rooms.css'
import './RoomsPage.css'

function LobbyBrowser({ studyRoom, initialSearch }) {
  const [search, setSearch] = useState(initialSearch)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const serverFilters = useMemo(() => toServerFilters(filters), [filters])
  const publicRooms = useRoomSearch(search, serverFilters)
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
          total={publicRooms.total}
          facets={publicRooms.facets}
          legacy={publicRooms.legacy}
          status={publicRooms.status}
          error={publicRooms.error}
          search={search}
          onSearchChange={setSearch}
          filters={filters}
          activeFilterCount={Object.keys(serverFilters).length}
          onFiltersChange={setFilters}
          onClearFilters={() => setFilters(EMPTY_FILTERS)}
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
