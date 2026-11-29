import BlockedUsersCard from '../features/safety/BlockedUsersCard'
import AvatarPicker from '../features/profile/AvatarPicker'
import ProfileDetailsForm from '../features/profile/ProfileDetailsForm'
import ProfileForm from '../features/profile/ProfileForm'
import ProfileStatsCard from '../features/profile/ProfileStatsCard'
import { useProfileViewer } from '../features/profile/profileViewer'
import '../features/rooms/rooms.css'
import './ProfilePage.css'

// Kendi profilini düzenleme. Değişiklikler veritabanına kaydedilir; lobi, sohbet ve arkadaş
// listelerinde görünür.
function ProfilePage({ userId, profileState }) {
  const { openProfile } = useProfileViewer()
  const { profile, status, applyProfile, reload } = profileState

  return (
    <div className="profile-page">
      <header className="profile-page-header">
        <h1 className="profile-page-title">Profilim</h1>
        {profile && (
          <button type="button" className="room-button" onClick={() => openProfile(userId)}>
            Profilimi önizle
          </button>
        )}
      </header>

      {status === 'loading' && !profile && <p role="status">Profilin yükleniyor…</p>}

      {status === 'error' && !profile && (
        <div className="room-alert room-alert--error" role="alert">
          <p>Profilin yüklenemedi. İnternet bağlantını kontrol edip tekrar dene.</p>
          <button type="button" className="room-button" onClick={reload}>
            Tekrar dene
          </button>
        </div>
      )}

      {profile && (
        <div className="profile-page-grid">
          <ProfileForm key={profile.id} profile={profile} onProfileChange={applyProfile} />
          <AvatarPicker userId={userId} profile={profile} onProfileChange={applyProfile} />
          <ProfileStatsCard />
          <ProfileDetailsForm />
          <BlockedUsersCard />
        </div>
      )}
    </div>
  )
}

export default ProfilePage
