import Avatar from '../../components/Avatar'
import Card from '../../components/Card'
import DemoBadge from '../../components/DemoBadge'
import Icon from '../../components/Icon'
import { STATUS_LABELS } from '../../lib/demoData'
import { formatMinutes } from '../../lib/format'
import './FriendsSummaryCard.css'

function FriendsSummaryCard({ friends, onShowAll, className = '' }) {
  return (
    <Card className={`friends-summary ${className}`} aria-labelledby="friends-summary-title">
      <div className="card-header">
        <h2 id="friends-summary-title" className="card-title">
          <Icon name="friends" size={22} />
          Arkadaşların
        </h2>
        <div className="friends-summary-actions">
          <DemoBadge />
          <button type="button" className="friends-summary-all" onClick={onShowAll}>
            Tümünü Gör
          </button>
        </div>
      </div>

      {friends.length > 0 ? (
        <ul className="friends-list">
          {friends.map((friend) => (
            <li key={friend.userId} className="friends-item">
              <Avatar name={friend.user.displayName} tone={friend.user.avatarTone} size={48} />
              <div className="friends-item-text">
                <span className="friends-item-name">{friend.user.displayName}</span>
                <span className="friends-item-status">
                  <span className={`status-dot status-dot--${friend.status}`} aria-hidden="true" />
                  {STATUS_LABELS[friend.status]} · {formatMinutes(friend.minutes)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="friends-empty">Henüz arkadaşın yok.</p>
      )}
    </Card>
  )
}

export default FriendsSummaryCard
