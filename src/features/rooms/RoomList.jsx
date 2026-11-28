import Card from '../../components/Card'
import Icon from '../../components/Icon'

function RoomList({ rooms, status, error, search, onSearchChange, onRetry, onJoin, joinDisabled }) {
  return (
    <Card className="room-list-card" aria-labelledby="room-list-title">
      <div className="card-header">
        <h2 id="room-list-title" className="card-title">
          <Icon name="group" size={22} />
          Açık lobiler
        </h2>
      </div>

      <div className="room-search">
        <label htmlFor="room-search-input" className="visually-hidden">
          Lobi adına veya konuya göre ara
        </label>
        <Icon name="search" className="room-search-icon" />
        <input
          id="room-search-input"
          type="search"
          placeholder="Lobi adı veya konu ara"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      {status === 'loading' && (
        <p className="room-list-status" role="status">
          Lobiler yükleniyor…
        </p>
      )}

      {status === 'error' && (
        <div className="room-alert room-alert--error" role="alert">
          <p>{error}</p>
          <button type="button" className="room-button" onClick={onRetry}>
            Tekrar dene
          </button>
        </div>
      )}

      {status === 'ready' && rooms.length === 0 && (
        <p className="room-list-status">
          {search.trim()
            ? 'Aramana uygun açık lobi bulunamadı.'
            : 'Şu anda açık lobi yok. İlk lobiyi sen oluşturabilirsin.'}
        </p>
      )}

      {status === 'ready' && rooms.length > 0 && (
        <ul className="room-list">
          {rooms.map((room) => {
            const isFull = room.memberCount >= room.capacity
            return (
              <li key={room.id} className="room-list-item">
                <div className="room-list-info">
                  <h3 className="room-list-name">{room.name}</h3>
                  <p className="room-list-topic">{room.topic}</p>
                  {room.description && <p className="room-list-description">{room.description}</p>}
                  <p className="room-list-meta">
                    <span>
                      {room.memberCount}/{room.capacity} kişi
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Kurucu: {room.ownerDisplayName}</span>
                  </p>
                </div>
                <button
                  type="button"
                  className="room-button room-button--primary"
                  disabled={isFull || joinDisabled}
                  aria-label={isFull ? `${room.name} lobisi dolu` : `${room.name} lobisine katıl`}
                  onClick={() => onJoin(room.id)}
                >
                  {isFull ? 'Dolu' : 'Katıl'}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {status === 'ready' && (
        <button type="button" className="room-link-button" onClick={onRetry}>
          Listeyi yenile
        </button>
      )}
    </Card>
  )
}

export default RoomList
