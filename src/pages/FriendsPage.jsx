import { useState } from 'react'
import Card from '../components/Card'
import Icon from '../components/Icon'
import FriendActionButtons from '../features/friends/FriendActionButtons'
import FriendRoomJoin from '../features/friends/FriendRoomJoin'
import PresenceBadge from '../features/friends/PresenceBadge'
import UserRow from '../features/friends/UserRow'
import useFriends from '../hooks/useFriends'
import useUserSearch from '../hooks/useUserSearch'
import { PRESENCE_ORDER, SEARCH_MIN_LENGTH } from '../lib/friendsApi'
import '../features/friends/friends.css'
import '../features/rooms/rooms.css'
// Arama kutusu ve liste durum metni stilleri lobi sayfasıyla ortaktır.
import './RoomsPage.css'
import './FriendsPage.css'

function sortFriends(friends) {
  return [...friends].sort(
    (a, b) =>
      (PRESENCE_ORDER[a.presence] ?? 9) - (PRESENCE_ORDER[b.presence] ?? 9) ||
      a.displayName.localeCompare(b.displayName, 'tr'),
  )
}

function UserSearch({ initialQuery, friendsState }) {
  const [query, setQuery] = useState(initialQuery)
  const [searchToken, setSearchToken] = useState(0)
  const search = useUserSearch(query, searchToken)

  async function handleAction(action, userId) {
    await friendsState.act(action, userId)
    // İlişki durumu değiştiği için sonuçlar yeniden alınır.
    setSearchToken((token) => token + 1)
  }

  return (
    <Card aria-labelledby="user-search-title">
      <h2 id="user-search-title" className="card-title">
        <Icon name="search" size={22} />
        Kullanıcı ara
      </h2>
      <div className="room-search friends-search">
        <label htmlFor="user-search-input" className="visually-hidden">
          Kullanıcı adıyla ara
        </label>
        <Icon name="search" className="room-search-icon" />
        <input
          id="user-search-input"
          type="search"
          placeholder="Kullanıcı adı (ör. ayse_nur)"
          autoComplete="off"
          maxLength={31}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <div aria-live="polite">
        {search.status === 'idle' && (
          <p className="room-list-status">
            {search.tooShort
              ? `Aramak için en az ${SEARCH_MIN_LENGTH} karakter yaz.`
              : 'Kullanıcı adının başını yazarak arkadaşlarını bulabilirsin.'}
          </p>
        )}
        {search.status === 'loading' && <p className="room-list-status">Aranıyor…</p>}
        {search.status === 'error' && (
          <p className="room-alert room-alert--error" role="alert">
            {search.error}
          </p>
        )}
        {search.status === 'ready' && search.results.length === 0 && (
          <p className="room-list-status">Bu kullanıcı adıyla eşleşen kimse bulunamadı.</p>
        )}
        {search.status === 'ready' && search.results.length > 0 && (
          <ul className="user-list">
            {search.results.map((user) => (
              <UserRow key={user.id} user={user}>
                <FriendActionButtons
                  relation={user.relation}
                  displayName={user.displayName}
                  busy={friendsState.pendingIds.includes(user.id)}
                  onAction={(action) => handleAction(action, user.id)}
                />
              </UserRow>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}

function FriendRequests({ friendsState }) {
  const { incoming, outgoing, pendingIds, act } = friendsState
  if (!incoming.length && !outgoing.length) return null

  return (
    <Card aria-labelledby="friend-requests-title">
      <h2 id="friend-requests-title" className="card-title">
        Arkadaşlık istekleri
      </h2>

      {incoming.length > 0 && (
        <section className="friends-section" aria-labelledby="incoming-title">
          <h3 id="incoming-title" className="friends-section-title">
            Gelen istekler ({incoming.length})
          </h3>
          <ul className="user-list">
            {incoming.map((user) => (
              <UserRow key={user.id} user={user}>
                <FriendActionButtons
                  relation="incoming"
                  displayName={user.displayName}
                  busy={pendingIds.includes(user.id)}
                  onAction={(action) => act(action, user.id)}
                />
              </UserRow>
            ))}
          </ul>
        </section>
      )}

      {outgoing.length > 0 && (
        <section className="friends-section" aria-labelledby="outgoing-title">
          <h3 id="outgoing-title" className="friends-section-title">
            Gönderdiğin istekler ({outgoing.length})
          </h3>
          <ul className="user-list">
            {outgoing.map((user) => (
              <UserRow key={user.id} user={user}>
                <FriendActionButtons
                  relation="outgoing"
                  displayName={user.displayName}
                  busy={pendingIds.includes(user.id)}
                  onAction={(action) => act(action, user.id)}
                />
              </UserRow>
            ))}
          </ul>
        </section>
      )}
    </Card>
  )
}

function FriendsPage({ studyRoom, onNavigate, initialSearch = '' }) {
  const friendsState = useFriends({ poll: true })
  const friends = sortFriends(friendsState.friends)

  async function handleJoin(roomId) {
    await studyRoom.joinPublicRoom(roomId)
    // Başarılıysa lobi ekranı, değilse lobi listesi ve hata mesajı açılır.
    onNavigate('rooms')
  }

  return (
    <div className="friends-page">
      <header>
        <h1 className="friends-page-title">Arkadaşlar</h1>
        <p className="friends-page-subtitle">
          Arkadaşlarının ne yaptığını gör, herkese açık lobilerine katıl ve birlikte çalış.
        </p>
      </header>

      {friendsState.actionError && (
        <div className="room-alert room-alert--error" role="alert">
          <p>{friendsState.actionError}</p>
          <button type="button" className="room-link-button" onClick={friendsState.clearActionError}>
            Kapat
          </button>
        </div>
      )}

      <div className="friends-page-grid">
        <Card aria-labelledby="friend-list-title">
          <h2 id="friend-list-title" className="card-title">
            <Icon name="friends" size={22} />
            Arkadaşların{friendsState.status === 'ready' ? ` (${friends.length})` : ''}
          </h2>

          {friendsState.status === 'loading' && <p className="room-list-status">Arkadaşların yükleniyor…</p>}

          {friendsState.status === 'error' && (
            <div className="room-alert room-alert--error" role="alert">
              <p>{friendsState.loadError}</p>
              <button type="button" className="room-button" onClick={friendsState.reload}>
                Tekrar dene
              </button>
            </div>
          )}

          {friendsState.status === 'ready' && friends.length === 0 && (
            <p className="room-list-status">
              Henüz arkadaşın yok. Kullanıcı adıyla arama yaparak arkadaşlık isteği gönderebilirsin.
            </p>
          )}

          {friends.length > 0 && (
            <ul className="user-list">
              {friends.map((friend) => (
                <UserRow
                  key={friend.id}
                  user={friend}
                  status={
                    <div className="user-row-status">
                      <PresenceBadge presence={friend.presence} />
                    </div>
                  }
                >
                  <button
                    type="button"
                    className="room-button"
                    onClick={() => onNavigate('messages', { dmUserId: friend.id })}
                  >
                    Mesaj gönder
                  </button>
                  <FriendRoomJoin
                    room={friend.room}
                    studyRoom={studyRoom}
                    onJoin={handleJoin}
                    onOpenRooms={() => onNavigate('rooms')}
                  />
                </UserRow>
              ))}
            </ul>
          )}

          <p className="friends-note">
            Durumlar yaklaşıktır ve dakikada bir yenilenir. Arkadaşların yalnızca herkese açık lobileri
            gösterilir.
          </p>
        </Card>

        <div className="friends-page-side">
          <UserSearch initialQuery={initialSearch} friendsState={friendsState} />
          <FriendRequests friendsState={friendsState} />
        </div>
      </div>
    </div>
  )
}

export default FriendsPage
