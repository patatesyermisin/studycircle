import Card from '../../components/Card'
import DemoBadge from '../../components/DemoBadge'
import Icon from '../../components/Icon'
import LibraryRoom from '../../components/illustrations/LibraryRoom'
import './FeaturedRoomCard.css'

function FeaturedRoomCard({ room, onJoin, className = '' }) {
  const participantCount = room.participants.length

  return (
    <Card className={`room-card ${className}`} aria-labelledby="featured-room-title">
      <div className="room-card-art">
        <LibraryRoom className="room-card-illustration" />
        <span className="room-card-badge">
          <DemoBadge light />
        </span>
      </div>
      <div className="room-card-body">
        <div className="room-card-info">
          <h2 id="featured-room-title" className="room-card-title">
            {room.name}
          </h2>
          <p className="room-card-meta">
            <Icon name="group" size={18} />
            {participantCount} kişi çalışıyor
          </p>
        </div>
        <button
          type="button"
          className="room-card-join"
          aria-label={`${room.name} odasına katıl`}
          onClick={onJoin}
        >
          Katıl
          <Icon name="play" size={16} />
        </button>
      </div>
    </Card>
  )
}

export default FeaturedRoomCard
