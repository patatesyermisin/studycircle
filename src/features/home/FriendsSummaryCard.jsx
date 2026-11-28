import Card from '../../components/Card'
import Icon from '../../components/Icon'
import UserAvatar from '../../components/UserAvatar'
import useFriends from '../../hooks/useFriends'
import { PRESENCE_ORDER } from '../../lib/friendsApi'
import PresenceBadge from '../friends/PresenceBadge'
import { useProfileViewer } from '../profile/profileViewer'
import './FriendsSummaryCard.css'

const MAX_VISIBLE = 4

// Ana sayfadaki arkadaş özeti: gerçek veriler. Ana sayfa açıkken ve sekme görünürken 60 sn'de bir
// tek toplu sorguyla yenilenir; sekmeye dönünce gerekirse hemen yenilenir (bkz. useFriends).
function FriendsSummaryCard({ onShowAll, className = '' }) {
  const friendsState = useFriends({ poll: true })
  const { openProfile } = useProfileViewer()
  const friends = [...friendsState.friends]
    .sort((a, b) => (PRESENCE_ORDER[a.presence] ?? 9) - (PRESENCE_ORDER[b.presence] ?? 9))
    .slice(0, MAX_VISIBLE)
  const incomingCount = friendsState.incoming.length

  return (
    <Card className={`friends-summary ${className}`} aria-labelledby="friends-summary-title">
      <div className="card-header">
        <h2 id="friends-summary-title" className="card-title">
          <Icon name="friends" size={22} />
          Arkadaşların
        </h2>
        <button type="button" className="friends-summary-all" onClick={onShowAll}>
          Tümünü Gör
        </button>
      </div>

      {incomingCount > 0 && (
        <button type="button" className="friends-summary-requests" onClick={onShowAll}>
          {incomingCount} yeni arkadaşlık isteğin var
        </button>
      )}

      {friendsState.status === 'loading' && <p className="friends-empty">Arkadaşların yükleniyor…</p>}

      {friendsState.status === 'error' && (
        <p className="friends-empty" role="alert">
          {friendsState.loadError}{' '}
          <button type="button" className="friends-summary-all" onClick={friendsState.reload}>
            Tekrar dene
          </button>
        </p>
      )}

      {friendsState.status === 'ready' && friends.length === 0 && (
        <p className="friends-empty">Henüz arkadaşın yok. Arkadaşlar sayfasından kullanıcı adıyla arayabilirsin.</p>
      )}

      {friends.length > 0 && (
        <ul className="friends-list">
          {friends.map((friend) => (
            <li key={friend.id} className="friends-item">
              <UserAvatar
                userId={friend.id}
                name={friend.displayName}
                avatarKey={friend.avatarKey}
                avatarPath={friend.avatarPath}
                size={48}
              />
              <div className="friends-item-text">
                <button type="button" className="friends-item-name" onClick={() => openProfile(friend.id)}>
                  {friend.displayName}
                  <span className="visually-hidden">: profili aç</span>
                </button>
                <span className="friends-item-status">
                  <PresenceBadge presence={friend.presence} />
                  {friend.room && <span className="friends-item-room">{friend.room.name}</span>}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export default FriendsSummaryCard
