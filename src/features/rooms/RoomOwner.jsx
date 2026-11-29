import UserAvatar from '../../components/UserAvatar'
import useUserProfile from '../../hooks/useUserProfile'
import { useProfileViewer } from '../profile/profileViewer'

// Lobi kurucusu: avatar + ad; tıklayınca ortak profil penceresi açılır (lobiye katılmaz).
// Avatar ve güncel ad mevcut profil önbelleğinden gelir (ekrandaki tüm kurucular tek toplu sorguyla).
// Profil penceresi mevcut gizlilik, arkadaşlık, mesaj ve engelleme kurallarını uygular.
// Kurucu kimliği yoksa (eski RPC) yalnızca ad yazılır.
function RoomOwner({ ownerId, ownerName, username, size = 24 }) {
  const { openProfile } = useProfileViewer()
  const cached = useUserProfile(ownerId)
  const name = cached?.displayName || ownerName

  if (!ownerId) return <span>Kurucu: {ownerName}</span>

  return (
    <span className="room-owner">
      Kurucu:
      <button
        type="button"
        className="room-owner-button"
        onClick={(event) => {
          event.stopPropagation()
          openProfile(ownerId)
        }}
      >
        <UserAvatar userId={ownerId} name={name} size={size} lookup />
        <span className="room-owner-name">
          {name}
          {username && ` (@${cached?.username || username})`}
        </span>
        <span className="visually-hidden">: profili aç</span>
      </button>
    </span>
  )
}

export default RoomOwner
