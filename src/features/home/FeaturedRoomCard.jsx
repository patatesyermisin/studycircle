import Card from '../../components/Card'
import Icon from '../../components/Icon'
import LibraryRoom from '../../components/illustrations/LibraryRoom'
import './FeaturedRoomCard.css'

// Ana sayfadaki lobi kartı (gerçek veri):
// kullanıcı bir lobideyse o lobi; değilse en kalabalık açık lobi; hiç yoksa lobi oluşturma çağrısı.
function FeaturedRoomCard({ activeRoom, activeMemberCount, featuredRoom, listStatus, busy, onOpenRooms, onJoin, className = '' }) {
  let badge = null
  let title = 'Çalışma lobileri'
  let meta
  let action = { label: 'Lobilere göz at', onClick: onOpenRooms, ariaLabel: undefined }

  if (activeRoom) {
    badge = 'Senin lobin'
    title = activeRoom.name
    meta = activeMemberCount > 0 ? `${activeMemberCount}/${activeRoom.capacity} kişi lobide` : activeRoom.topic
    action = { label: 'Lobiye dön', onClick: onOpenRooms, ariaLabel: `${activeRoom.name} lobisine dön` }
  } else if (featuredRoom) {
    const isFull = featuredRoom.memberCount >= featuredRoom.capacity
    badge = 'Açık lobi'
    title = featuredRoom.name
    meta = `${featuredRoom.topic} · ${featuredRoom.memberCount}/${featuredRoom.capacity} kişi`
    action = isFull
      ? { label: 'Lobilere göz at', onClick: onOpenRooms, ariaLabel: undefined }
      : { label: 'Katıl', onClick: () => onJoin(featuredRoom.id), ariaLabel: `${featuredRoom.name} lobisine katıl` }
  } else if (listStatus === 'loading') {
    meta = 'Lobiler yükleniyor…'
  } else if (listStatus === 'error') {
    meta = 'Lobiler şu anda yüklenemedi.'
  } else {
    title = 'Henüz açık lobi yok'
    meta = 'İlk lobiyi sen oluştur.'
    action = { label: 'Lobi oluştur', onClick: onOpenRooms, ariaLabel: undefined }
  }

  return (
    <Card className={`room-card ${className}`} aria-labelledby="featured-room-title">
      <div className="room-card-art">
        <LibraryRoom className="room-card-illustration" />
        {badge && <span className="room-card-badge">{badge}</span>}
      </div>
      <div className="room-card-body">
        <div className="room-card-info">
          <h2 id="featured-room-title" className="room-card-title">
            {title}
          </h2>
          {meta && (
            <p className="room-card-meta">
              <Icon name="group" size={18} />
              {meta}
            </p>
          )}
        </div>
        <button
          type="button"
          className="room-card-join"
          aria-label={action.ariaLabel}
          disabled={busy}
          onClick={action.onClick}
        >
          {action.label}
          <Icon name="play" size={16} />
        </button>
      </div>
    </Card>
  )
}

export default FeaturedRoomCard
