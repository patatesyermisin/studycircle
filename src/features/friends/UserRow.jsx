import CountryFlag from '../../components/CountryFlag'
import UserAvatar from '../../components/UserAvatar'
import { useProfileViewer } from '../profile/profileViewer'
import './friends.css'

// Arama sonuçları, istekler ve arkadaş listesi için ortak satır. Ada tıklayınca profil açılır.
function UserRow({ user, status, children }) {
  const { openProfile } = useProfileViewer()

  return (
    <li className="user-row">
      <UserAvatar
        userId={user.id}
        name={user.displayName}
        avatarKey={user.avatarKey}
        avatarPath={user.avatarPath}
        size={48}
      />
      <div className="user-row-info">
        <button type="button" className="user-row-name" onClick={() => openProfile(user.id)}>
          {user.displayName}
          <span className="visually-hidden">: profili aç</span>
        </button>
        <p className="user-row-meta">
          <span>@{user.username}</span>
          {user.countryCode && <CountryFlag code={user.countryCode} showName={false} />}
        </p>
        {status}
      </div>
      {children && <div className="user-row-actions">{children}</div>}
    </li>
  )
}

export default UserRow
