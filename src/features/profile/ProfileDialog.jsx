import { useEffect, useRef, useState } from 'react'
import CountryFlag from '../../components/CountryFlag'
import UserAvatar from '../../components/UserAvatar'
import { blockUser, unblockUser } from '../../lib/dmApi'
import { fetchUserProfile, runFriendAction } from '../../lib/friendsApi'
import { getSocialErrorMessage } from '../../lib/socialErrors'
import FriendActionButtons from '../friends/FriendActionButtons'
import FriendRoomJoin from '../friends/FriendRoomJoin'
import PresenceBadge from '../friends/PresenceBadge'
import ReportDialog from '../safety/ReportDialog'
import ProfileStatsGrid from '../stats/ProfileStatsGrid'
import ProfileDetailsView from './ProfileDetailsView'
import '../rooms/rooms.css'
import './ProfileDialog.css'

// Bir kullanıcının profil penceresi. E-posta veya giriş bilgisi gösterilmez (sunucu da döndürmez).
// Durum ve açık lobi bilgisi yalnızca arkadaşlara gösterilir.
function ProfileDialog({ userId, currentUserId, studyRoom, onClose, onEditProfile, onNavigate }) {
  const dialogRef = useRef(null)
  const [state, setState] = useState({ status: 'loading', profile: null, error: '' })
  const [reloadToken, setReloadToken] = useState(0)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [reporting, setReporting] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  useEffect(() => {
    let active = true
    fetchUserProfile(userId).then(({ data, error }) => {
      if (!active) return
      if (error) {
        setState({ status: 'error', profile: null, error: getSocialErrorMessage(error, 'Profil yüklenemedi. Lütfen tekrar dene.') })
        return
      }
      setState({ status: 'ready', profile: data, error: '' })
    })
    return () => {
      active = false
    }
  }, [userId, reloadToken])

  async function handleAction(action) {
    setActionError('')
    setBusy(true)
    const { error } = await runFriendAction(action, userId)
    setBusy(false)
    if (error) setActionError(getSocialErrorMessage(error, 'İşlem tamamlanamadı. Lütfen tekrar dene.'))
    setReloadToken((token) => token + 1)
  }

  // Engelleme arkadaşlığı ve bekleyen istekleri kaldırır; engel kaldırılınca arkadaşlık geri gelmez.
  async function toggleBlock() {
    const blocking = !state.profile.blockedByMe
    if (
      blocking &&
      !window.confirm(
        `${state.profile.displayName} engellensin mi? Arkadaşlığınız ve bekleyen istekler kaldırılır; birbirinize mesaj ve arkadaşlık isteği gönderemezsiniz.`,
      )
    ) {
      return
    }
    setActionError('')
    setBusy(true)
    const { error } = blocking ? await blockUser(userId) : await unblockUser(userId)
    setBusy(false)
    if (error) setActionError(getSocialErrorMessage(error, 'İşlem tamamlanamadı. Lütfen tekrar dene.'))
    setReloadToken((token) => token + 1)
  }

  async function handleJoin(roomId) {
    await studyRoom.joinPublicRoom(roomId)
    onClose()
    onNavigate('rooms')
  }

  const profile = state.profile
  const isMe = userId === currentUserId

  return (
    // Escape ve dış tıklama: tarayıcının dialog davranışı "close" olayını tetikler.
    <dialog
      ref={dialogRef}
      className="profile-dialog"
      aria-labelledby="profile-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current.close()
      }}
    >
      <div className="profile-dialog-body">
        <button
          type="button"
          className="profile-dialog-close"
          aria-label="Profili kapat"
          onClick={() => dialogRef.current?.close()}
        >
          ×
        </button>

        {state.status === 'loading' && (
          <p id="profile-dialog-title" className="profile-dialog-status">
            Profil yükleniyor…
          </p>
        )}

        {state.status === 'error' && (
          <div className="profile-dialog-status" role="alert">
            <p id="profile-dialog-title">{state.error}</p>
            <button type="button" className="room-button" onClick={() => setReloadToken((token) => token + 1)}>
              Tekrar dene
            </button>
          </div>
        )}

        {profile && (
          <>
            <div className="profile-dialog-header">
              <UserAvatar
                userId={profile.id}
                name={profile.displayName}
                avatarKey={profile.avatarKey}
                avatarPath={profile.avatarPath}
                size={96}
              />
              <div className="profile-dialog-names">
                <h2 id="profile-dialog-title" className="profile-dialog-name">
                  {profile.displayName}
                </h2>
                <p className="profile-dialog-username">@{profile.username}</p>
                {profile.countryCode && (
                  <p className="profile-dialog-country">
                    <CountryFlag code={profile.countryCode} />
                  </p>
                )}
                {profile.presence && !isMe && <PresenceBadge presence={profile.presence} />}
              </div>
            </div>

            {profile.bio ? (
              <p className="profile-dialog-bio">{profile.bio}</p>
            ) : (
              // Boş alanlar başkalarına gösterilmez; kendi önizlemende hatırlatma olarak kalır.
              isMe && <p className="profile-dialog-bio profile-dialog-bio--empty">Henüz biyografi eklenmemiş.</p>
            )}

            <ProfileDetailsView details={profile.details} />
            {isMe && (
              <p className="profile-dialog-placeholder">Başkaları yalnızca paylaşmayı seçtiğin bilgileri görür.</p>
            )}

            {profile.room && !isMe && (
              <section className="profile-dialog-section" aria-label="Bulunduğu lobi">
                <h3 className="profile-dialog-section-title">Şu an herkese açık bir lobide</h3>
                <FriendRoomJoin
                  room={profile.room}
                  studyRoom={studyRoom}
                  onJoin={handleJoin}
                  onOpenRooms={() => {
                    onClose()
                    onNavigate('rooms')
                  }}
                />
              </section>
            )}

            <section className="profile-dialog-section" aria-label="Çalışma istatistikleri">
              <h3 className="profile-dialog-section-title">Çalışma istatistikleri</h3>
              {profile.stats ? (
                <ProfileStatsGrid summary={profile.stats} />
              ) : (
                <p className="profile-dialog-placeholder">
                  {isMe
                    ? 'İstatistikler henüz hazır değil.'
                    : 'Paylaşılmıyor.'}
                </p>
              )}
            </section>

            {actionError && (
              <p className="room-alert room-alert--error" role="alert">
                {actionError}
              </p>
            )}

            <div className="profile-dialog-actions">
              {isMe ? (
                <button
                  type="button"
                  className="room-button room-button--primary"
                  onClick={() => {
                    onClose()
                    onEditProfile()
                  }}
                >
                  Profilimi düzenle
                </button>
              ) : (
                <>
                  {profile.canMessage && (
                    <button
                      type="button"
                      className="room-button room-button--primary"
                      onClick={() => {
                        onClose()
                        onNavigate('messages', { dmUserId: profile.id })
                      }}
                    >
                      Mesaj gönder
                    </button>
                  )}
                  {!profile.blockedByMe && (
                    <FriendActionButtons
                      relation={profile.relation}
                      displayName={profile.displayName}
                      busy={busy}
                      onAction={handleAction}
                      allowRemove
                    />
                  )}
                </>
              )}
            </div>

            {!isMe && (
              <div className="profile-dialog-safety">
                {profile.blockedByMe && <p className="profile-dialog-placeholder">Bu kişiyi engelledin.</p>}
                <button
                  type="button"
                  className={`room-link-button${profile.blockedByMe ? '' : ' room-link-button--danger'}`}
                  disabled={busy}
                  onClick={toggleBlock}
                >
                  {profile.blockedByMe ? 'Engeli kaldır' : 'Engelle'}
                </button>
                <button type="button" className="room-link-button" onClick={() => setReporting(true)}>
                  Şikâyet et
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {reporting && profile && (
        <ReportDialog userId={profile.id} displayName={profile.displayName} onClose={() => setReporting(false)} />
      )}
    </dialog>
  )
}

export default ProfileDialog
