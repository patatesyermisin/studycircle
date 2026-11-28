import { useRef, useState } from 'react'
import Card from '../../components/Card'
import PresetAvatar from '../../components/PresetAvatar'
import UserAvatar from '../../components/UserAvatar'
import { AVATAR_PRESETS } from '../../lib/avatars'
import { ALLOWED_IMAGE_TYPES } from '../../lib/imageResize'
import { removeAvatarPhoto, setMyAvatar, uploadAvatarPhoto } from '../../lib/profilesApi'
import { getSocialErrorMessage } from '../../lib/socialErrors'

// Profil fotoğrafı yükleme/kaldırma ve hazır avatar seçimi. Değişiklikler hemen kaydedilir.
function AvatarPicker({ userId, profile, onProfileChange }) {
  const fileInputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  // Başarısız yüklemede "Tekrar dene" için son seçilen dosya.
  const [retryFile, setRetryFile] = useState(null)

  const currentKey = profile.avatarPath ? 'photo' : profile.avatarKey ?? 'initials'

  async function run(task, workingText, successText) {
    setError('')
    setRetryFile(null)
    setStatus(workingText)
    setBusy(true)
    const { data, error: taskError } = await task()
    setBusy(false)
    if (taskError) {
      setStatus('')
      setError(getSocialErrorMessage(taskError, 'Avatar kaydedilemedi. Lütfen tekrar dene.'))
      return false
    }
    onProfileChange(data)
    setStatus(successText)
    return true
  }

  async function upload(file) {
    const ok = await run(
      () => uploadAvatarPhoto(userId, file, profile.avatarPath),
      'Fotoğraf hazırlanıyor ve yükleniyor…',
      'Profil fotoğrafın güncellendi.',
    )
    if (!ok) setRetryFile(file)
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0]
    // Aynı dosya tekrar seçilebilsin.
    event.target.value = ''
    if (file) upload(file)
  }

  function choosePreset(key) {
    if (busy || key === currentKey) return
    run(() => setMyAvatar(key === 'initials' ? null : key), 'Kaydediliyor…', 'Avatarın güncellendi.')
  }

  return (
    <Card aria-labelledby="avatar-picker-title">
      <h2 id="avatar-picker-title" className="card-title">
        Profil fotoğrafı ve avatar
      </h2>

      <div className="avatar-picker-current">
        <UserAvatar
          userId={userId}
          name={profile.displayName}
          avatarKey={profile.avatarKey}
          avatarPath={profile.avatarPath}
          size={96}
        />
        <div className="avatar-picker-upload">
          <input
            ref={fileInputRef}
            id="avatar-file-input"
            type="file"
            accept={ALLOWED_IMAGE_TYPES.join(',')}
            className="visually-hidden"
            onChange={handleFileChange}
            disabled={busy}
          />
          <button
            type="button"
            className="room-button room-button--primary"
            disabled={busy}
            onClick={() => fileInputRef.current?.click()}
          >
            {profile.avatarPath ? 'Fotoğrafı değiştir' : 'Fotoğraf yükle'}
          </button>
          {profile.avatarPath && (
            <button
              type="button"
              className="room-button"
              disabled={busy}
              onClick={() => run(removeAvatarPhoto, 'Fotoğraf kaldırılıyor…', 'Fotoğrafın kaldırıldı.')}
            >
              Fotoğrafı kaldır
            </button>
          )}
          <p className="profile-hint">JPEG, PNG veya WebP; en fazla 5 MB. Fotoğraf kare olarak kırpılır ve küçültülür.</p>
        </div>
      </div>

      <div aria-live="polite">
        {status && !error && <p className="profile-status">{status}</p>}
        {error && (
          <div className="room-alert room-alert--error" role="alert">
            <p>{error}</p>
            {retryFile && (
              <button type="button" className="room-link-button" onClick={() => upload(retryFile)}>
                Tekrar dene
              </button>
            )}
          </div>
        )}
      </div>

      <fieldset className="avatar-picker-presets" disabled={busy}>
        <legend>Hazır avatarlar</legend>
        <div className="avatar-picker-grid">
          <label className={`avatar-option${currentKey === 'initials' ? ' avatar-option--selected' : ''}`}>
            <input
              type="radio"
              name="avatar-choice"
              className="visually-hidden"
              checked={currentKey === 'initials'}
              onChange={() => choosePreset('initials')}
            />
            <span className="avatar-option-initials" aria-hidden="true">
              Aa
            </span>
            <span className="avatar-option-label">Baş harfler</span>
          </label>
          {AVATAR_PRESETS.map((preset) => (
            <label
              key={preset.key}
              className={`avatar-option${currentKey === preset.key ? ' avatar-option--selected' : ''}`}
            >
              <input
                type="radio"
                name="avatar-choice"
                className="visually-hidden"
                checked={currentKey === preset.key}
                onChange={() => choosePreset(preset.key)}
              />
              <PresetAvatar avatarKey={preset.key} size={56} />
              <span className="avatar-option-label">{preset.label}</span>
            </label>
          ))}
        </div>
        {profile.avatarPath && (
          <p className="profile-hint">Hazır avatar seçersen yüklediğin fotoğraf silinir.</p>
        )}
      </fieldset>
    </Card>
  )
}

export default AvatarPicker
