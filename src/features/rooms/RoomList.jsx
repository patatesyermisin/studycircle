import Card from '../../components/Card'
import Icon from '../../components/Icon'
import { getLanguageName } from '../../lib/profileOptions'
import RoomDistributions from './RoomDistributions'
import RoomFilters from './RoomFilters'
import RoomOwner from './RoomOwner'
import RoomTopic from './RoomTopic'

function RoomList({
  rooms,
  total,
  facets,
  legacy,
  status,
  error,
  search,
  onSearchChange,
  filters,
  activeFilterCount,
  onFiltersChange,
  onClearFilters,
  onRetry,
  onJoin,
  joinDisabled,
}) {
  const searching = search.trim() !== '' || activeFilterCount > 0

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
          Lobi adı, konu, üniversite veya şirket ara
        </label>
        <Icon name="search" className="room-search-icon" />
        <input
          id="room-search-input"
          type="search"
          maxLength={60}
          placeholder="Lobi adı, konu (ör. Calculus, CNG), üniversite veya şirket ara"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      {legacy ? (
        <p className="room-list-status">
          Filtreler ve katılımcı dağılımları için veritabanı kurulumu henüz tamamlanmadı; yalnızca ad ve konu araması
          çalışıyor.
        </p>
      ) : (
        <RoomFilters filters={filters} facets={facets} onChange={onFiltersChange} onClear={onClearFilters} />
      )}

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

      {status === 'ready' && (
        <p className="room-list-count" role="status">
          {total === 0 ? 'Lobi bulunamadı' : `${total} lobi bulundu`}
          {total > rooms.length && ` · ilk ${rooms.length} lobi gösteriliyor`}
        </p>
      )}

      {status === 'ready' && rooms.length === 0 && (
        <div className="room-list-empty">
          <Icon name="search" size={28} />
          {searching ? (
            <>
              <p>Aramana veya filtrelerine uygun açık lobi bulunamadı.</p>
              {activeFilterCount > 0 && (
                <button type="button" className="room-button" onClick={onClearFilters}>
                  Filtreleri temizle
                </button>
              )}
            </>
          ) : (
            <p>Şu anda açık lobi yok. İlk lobiyi sen oluşturabilirsin.</p>
          )}
        </div>
      )}

      {status === 'ready' && rooms.length > 0 && (
        <ul className="room-list">
          {rooms.map((room) => {
            const isFull = room.memberCount >= room.capacity
            return (
              <li key={room.id} className="room-list-item">
                <div className="room-list-info">
                  <h3 className="room-list-name">{room.name}</h3>
                  <RoomTopic topic={room.topic} topicTags={room.topicTags} />
                  {room.description && <p className="room-list-description">{room.description}</p>}
                  <p className="room-list-meta">
                    <span>
                      {room.memberCount}/{room.capacity} kişi
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="room-list-language">
                      <Icon name="globe" size={14} />
                      Dil: {getLanguageName(room.language)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <RoomOwner ownerId={room.ownerId} ownerName={room.ownerDisplayName} />
                  </p>
                  <RoomDistributions roomId={room.id} distributions={room.distributions} />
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
