import { useEffect, useState } from 'react'
import Card from '../../components/Card'
import { fetchBlockedUsers, unblockUser } from '../../lib/dmApi'
import { getSocialErrorMessage } from '../../lib/socialErrors'
import UserRow from '../friends/UserRow'
import '../friends/friends.css'
import '../rooms/rooms.css'
import './safety.css'

// Engellediğin kişiler ve engeli kaldırma. Engel kaldırılınca arkadaşlık geri gelmez.
function BlockedUsersCard() {
  const [state, setState] = useState({ status: 'loading', users: [], error: '' })
  const [reloadToken, setReloadToken] = useState(0)
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    let active = true
    fetchBlockedUsers().then(({ data, error }) => {
      if (!active) return
      if (error) {
        setState({ status: 'error', users: [], error: getSocialErrorMessage(error, 'Liste yüklenemedi.') })
        return
      }
      setState({ status: 'ready', users: data, error: '' })
    })
    return () => {
      active = false
    }
  }, [reloadToken])

  async function handleUnblock(user) {
    if (!window.confirm(`${user.displayName} adlı kullanıcının engeli kaldırılsın mı? Arkadaşlık geri gelmez.`)) return
    setActionError('')
    setBusyId(user.id)
    const { error } = await unblockUser(user.id)
    setBusyId(null)
    if (error) setActionError(getSocialErrorMessage(error, 'Engel kaldırılamadı. Lütfen tekrar dene.'))
    setReloadToken((token) => token + 1)
  }

  return (
    <Card aria-labelledby="blocked-users-title">
      <h2 id="blocked-users-title" className="card-title">
        Engellediğin kişiler
      </h2>

      {state.status === 'loading' && <p className="blocked-list-empty">Yükleniyor…</p>}
      {state.status === 'error' && (
        <p className="room-alert room-alert--error" role="alert">
          {state.error}
        </p>
      )}
      {state.status === 'ready' && state.users.length === 0 && (
        <p className="blocked-list-empty">Kimseyi engellemedin.</p>
      )}
      {actionError && (
        <p className="room-alert room-alert--error" role="alert">
          {actionError}
        </p>
      )}

      {state.users.length > 0 && (
        <ul className="user-list blocked-list">
          {state.users.map((user) => (
            <UserRow key={user.id} user={user}>
              <button
                type="button"
                className="room-button"
                disabled={busyId === user.id}
                onClick={() => handleUnblock(user)}
              >
                Engeli kaldır
              </button>
            </UserRow>
          ))}
        </ul>
      )}
    </Card>
  )
}

export default BlockedUsersCard
