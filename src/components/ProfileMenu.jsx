import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import UserAvatar from './UserAvatar'
import './ProfileMenu.css'

// E-posta yalnızca kullanıcının kendisine, bu menüde gösterilir; başka hiçbir kullanıcıya açılmaz.
function ProfileMenu({ profile, onSignOut, onEditProfile }) {
  const { displayName, username, email } = profile
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [error, setError] = useState('')
  const containerRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false)
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  async function handleSignOut() {
    setError('')
    setSigningOut(true)
    const { error: signOutError } = await onSignOut()
    // Başarılı çıkışta oturum kapanır ve giriş ekranı açılır.
    if (signOutError) {
      setError('Çıkış yapılamadı. İnternet bağlantını kontrol edip tekrar dene.')
      setSigningOut(false)
    }
  }

  return (
    <div className="profile-menu" ref={containerRef}>
      <button
        type="button"
        className="profile-menu-trigger"
        aria-expanded={open}
        aria-controls="profile-menu-panel"
        onClick={() => setOpen((current) => !current)}
      >
        <UserAvatar
          userId={profile.id}
          name={displayName}
          avatarKey={profile.avatarKey}
          avatarPath={profile.avatarPath}
          size={42}
        />
        <span className="profile-menu-name">{displayName}</span>
        <span className="visually-hidden">: profil menüsü</span>
        <Icon name="chevronDown" size={18} className="profile-menu-chevron" />
      </button>

      {open && (
        <div id="profile-menu-panel" className="profile-menu-panel">
          <div className="profile-menu-user">
            <span className="profile-menu-user-name">{displayName}</span>
            {username && <span className="profile-menu-username">@{username}</span>}
            <span className="profile-menu-email">{email}</span>
          </div>
          <button
            type="button"
            className="profile-menu-signout"
            onClick={() => {
              setOpen(false)
              onEditProfile()
            }}
          >
            <Icon name="friends" size={20} />
            Profilimi düzenle
          </button>
          {error && (
            <p className="profile-menu-error" role="alert">
              {error}
            </p>
          )}
          <button
            type="button"
            className="profile-menu-signout"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            <Icon name="logout" size={20} />
            {signingOut ? 'Çıkış yapılıyor…' : 'Çıkış yap'}
          </button>
        </div>
      )}
    </div>
  )
}

export default ProfileMenu
