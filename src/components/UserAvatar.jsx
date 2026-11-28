import { useState } from 'react'
import useAvatarUrl from '../hooks/useAvatarUrl'
import useUserProfile from '../hooks/useUserProfile'
import { avatarToneFor } from '../lib/avatarTone'
import Avatar from './Avatar'
import PresetAvatar from './PresetAvatar'
import './UserAvatar.css'

// Kullanıcı avatarı. Öncelik: profil fotoğrafı → hazır avatar → baş harfler.
// * Bilgiler prop olarak verilebilir (arama, arkadaş listesi) veya lookup ile profil
//   önbelleğinden alınır (lobi katılımcıları, sohbet mesajları).
// * Fotoğraf yüklenemezse hazır avatar veya baş harfler gösterilir; düzen bozulmaz.
// * Avatarın yanında her zaman ad yazılı olduğu için dekoratiftir (alt="").
function UserAvatar({ userId, name, avatarKey = null, avatarPath = null, size = 44, lookup = false }) {
  const cached = useUserProfile(lookup ? userId : null)
  const key = lookup && cached ? cached.avatarKey : avatarKey
  const path = lookup && cached ? cached.avatarPath : avatarPath
  const displayName = (lookup && cached?.displayName) || name

  const url = useAvatarUrl(path)
  const [failedUrl, setFailedUrl] = useState(null)

  if (url && url !== failedUrl) {
    return (
      <img
        className="user-avatar-photo"
        src={url}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        onError={() => setFailedUrl(url)}
      />
    )
  }

  if (key) return <PresetAvatar avatarKey={key} size={size} />

  return <Avatar name={displayName} tone={avatarToneFor(userId)} size={size} />
}

export default UserAvatar
