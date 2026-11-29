import { useState } from 'react'
import Card from '../../components/Card'
import SearchableSelect from '../../components/SearchableSelect'
import { COUNTRY_OPTIONS } from '../../lib/selectOptions'
import { updateMyProfile } from '../../lib/profilesApi'
import { getSocialErrorMessage } from '../../lib/socialErrors'

import { DISPLAY_NAME_MAX_LENGTH, DISPLAY_NAME_MIN_LENGTH } from '../auth/validation'

const BIO_MAX = 150
// Veritabanıyla aynı: supabase/migrations/20261128120000_create_profiles.sql (profiles_username_format).
const USERNAME_PATTERN = /^[a-z0-9_]{3,30}$/

// Görünen ad kuralı kayıt formuyla aynıdır (2–40 karakter); sunucu da aynı kuralı uygular.
function validate(values) {
  const errors = {}
  const displayName = values.displayName.trim()
  if (displayName.length < DISPLAY_NAME_MIN_LENGTH || displayName.length > DISPLAY_NAME_MAX_LENGTH) {
    errors.displayName = `Görünen ad ${DISPLAY_NAME_MIN_LENGTH}–${DISPLAY_NAME_MAX_LENGTH} karakter olmalı.`
  }
  if (!USERNAME_PATTERN.test(values.username)) {
    errors.username = 'Kullanıcı adı 3–30 karakter olmalı; yalnızca küçük harf (a-z), rakam ve alt çizgi (_) içerebilir.'
  }
  if (values.bio.trim().length > BIO_MAX) errors.bio = `Biyografi en fazla ${BIO_MAX} karakter olabilir.`
  return errors
}

// Hata kodunu ilgili alana bağlar (ör. kullanıcı adı alınmışsa kullanıcı adı alanının altında gösterilir).
const FIELD_FOR_CODE = {
  username_taken: 'username',
  username_invalid: 'username',
  display_name_invalid: 'displayName',
  bio_too_long: 'bio',
  country_invalid: 'countryCode',
}

// Görünen ad, kullanıcı adı, biyografi ve ülke. Sunucu onayından sonra uygulamanın her yerine yansır.
function ProfileForm({ profile, onProfileChange }) {
  const [values, setValues] = useState({
    displayName: profile.displayName ?? '',
    username: profile.username ?? '',
    bio: profile.bio ?? '',
    countryCode: profile.countryCode ?? '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setSaved(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSaving(true)
    const { data, error } = await updateMyProfile(values)
    setSaving(false)

    if (error) {
      const message = getSocialErrorMessage(error, 'Profilin kaydedilemedi. Lütfen tekrar dene.')
      const field = error.code === 'P0001' ? FIELD_FOR_CODE[error.message] : null
      if (field) setErrors({ [field]: message })
      else setFormError(message)
      return
    }

    onProfileChange(data)
    setValues({
      displayName: data.displayName,
      username: data.username,
      bio: data.bio ?? '',
      countryCode: data.countryCode ?? '',
    })
    setSaved(true)
  }

  return (
    <Card aria-labelledby="profile-form-title">
      <h2 id="profile-form-title" className="card-title">
        Profil bilgileri
      </h2>

      <form className="room-form" onSubmit={handleSubmit} noValidate>
        <fieldset className="profile-section">
        <legend>Temel profil bilgileri</legend>
        <div className="room-field">
          <label htmlFor="profile-display-name">Görünen ad</label>
          <input
            id="profile-display-name"
            type="text"
            maxLength={40}
            autoComplete="nickname"
            value={values.displayName}
            onChange={(event) => update('displayName', event.target.value)}
            aria-invalid={errors.displayName ? 'true' : undefined}
            aria-describedby={errors.displayName ? 'profile-display-name-error' : undefined}
          />
          {errors.displayName && (
            <p id="profile-display-name-error" className="room-field-error">
              {errors.displayName}
            </p>
          )}
        </div>

        <div className="room-field">
          <label htmlFor="profile-username">Kullanıcı adı</label>
          <div className="profile-username-input">
            <span aria-hidden="true">@</span>
            <input
              id="profile-username"
              type="text"
              maxLength={30}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck="false"
              value={values.username}
              // Kullanıcı adı her zaman küçük harftir.
              onChange={(event) => update('username', event.target.value.toLocaleLowerCase('en').replace(/\s/g, ''))}
              aria-invalid={errors.username ? 'true' : undefined}
              aria-describedby="profile-username-hint"
            />
          </div>
          <p id="profile-username-hint" className="profile-hint">
            Küçük harf (a-z), rakam ve alt çizgi; 3–30 karakter.
          </p>
          {errors.username && (
            <p className="room-field-error" role="alert">
              {errors.username}
            </p>
          )}
        </div>

        <div className="room-field">
          <label htmlFor="profile-country">
            Ülke <span className="room-field-optional">(isteğe bağlı)</span>
          </label>
          <SearchableSelect
            id="profile-country"
            options={COUNTRY_OPTIONS}
            value={values.countryCode}
            onChange={(code) => update('countryCode', code)}
            placeholder="Gösterme"
            searchPlaceholder="Ülke ara"
            clearable
            clearLabel="Ülkeyi kaldır"
            aria-describedby="profile-country-hint"
          />
          <p id="profile-country-hint" className="profile-hint">
            Herkese görünür. Konumun tespit edilmez.
          </p>
          {errors.countryCode && <p className="room-field-error">{errors.countryCode}</p>}
        </div>
        </fieldset>

        <fieldset className="profile-section">
        <legend>Hakkımda</legend>
        <div className="room-field">
          <label htmlFor="profile-bio">
            Biyografi <span className="room-field-optional">(isteğe bağlı)</span>
          </label>
          <textarea
            id="profile-bio"
            rows={3}
            maxLength={BIO_MAX}
            value={values.bio}
            onChange={(event) => update('bio', event.target.value)}
            aria-invalid={errors.bio ? 'true' : undefined}
            aria-describedby="profile-bio-counter"
            placeholder="Ör. Sabah çalışmayı seviyorum, matematik ve fizik çalışıyorum."
          />
          <p id="profile-bio-counter" className="profile-hint">
            {BIO_MAX - values.bio.length} karakter kaldı · herkese görünür
          </p>
          {errors.bio && <p className="room-field-error">{errors.bio}</p>}
        </div>
        </fieldset>

        {formError && (
          <p className="room-alert room-alert--error" role="alert">
            {formError}
          </p>
        )}
        {saved && (
          <p className="profile-status" role="status">
            Profilin kaydedildi.
          </p>
        )}

        <button type="submit" className="room-button room-button--primary profile-save" disabled={saving}>
          {saving ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
      </form>
    </Card>
  )
}

export default ProfileForm
