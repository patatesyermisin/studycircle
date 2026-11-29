import { useEffect, useState } from 'react'
import Card from '../../components/Card'
import Icon from '../../components/Icon'
import InfoTooltip from '../../components/InfoTooltip'
import SearchableSelect from '../../components/SearchableSelect'
import {
  DETAIL_TEXT_MAX,
  DETAIL_TEXT_MIN,
  MAX_LANGUAGES,
  MAX_ROLES,
  ROLES,
  VISIBILITY_OPTIONS,
  getStagesForLevel,
  isProtectedLevel,
} from '../../lib/profileOptions'
import { fetchMyProfileDetails, updateMyProfileDetails } from '../../lib/profilesApi'
import {
  DEPARTMENT_OPTIONS,
  EDUCATION_LEVEL_OPTIONS,
  LANGUAGE_OPTIONS,
  UNIVERSITY_OPTIONS,
  stageOptionsForLevel,
} from '../../lib/selectOptions'
import { getSocialErrorMessage } from '../../lib/socialErrors'

const TEXT_FIELDS = {
  university: 'Üniversite / okul',
  department: 'Bölüm',
  company: 'Şirket',
  expertise: 'Uzmanlık alanı',
}

function validate(values) {
  const errors = {}
  for (const [field, label] of Object.entries(TEXT_FIELDS)) {
    // Katalogdan seçilen kurum/bölüm adı sunucudan gelir; yalnızca elle girilen metin denetlenir.
    if ((field === 'university' && values.universityId) || (field === 'department' && values.departmentId)) continue
    const length = values[field].trim().length
    if (length > 0 && (length < DETAIL_TEXT_MIN || length > DETAIL_TEXT_MAX)) {
      errors[field] = `${label} ${DETAIL_TEXT_MIN}–${DETAIL_TEXT_MAX} karakter olmalı.`
    }
  }
  if (values.roles.length > MAX_ROLES) errors.roles = `En fazla ${MAX_ROLES} rol seçebilirsin.`
  return errors
}

// Paylaşım seçimi. Korumalı alanlarda (ortaokul/lise okul ve sınıf bilgisi) "Herkes" seçilemez.
function VisibilitySelect({ id, value, onChange, disabled, protectedField, label = 'Kimler görebilir', info }) {
  return (
    <div className="profile-visibility">
      <label htmlFor={id}>
        <Icon name="lock" size={16} />
        {label}
      </label>
      {info && <InfoTooltip label={label}>{info}</InfoTooltip>}
      <select id={id} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)}>
        {VISIBILITY_OPTIONS.filter((option) => !(protectedField && option.code === 'everyone')).map((option) => (
          <option key={option.code} value={option.code}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

function DetailsFields({ initial, onSaved }) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const stages = getStagesForLevel(values.educationLevel)
  const protectedLevel = isProtectedLevel(values.educationLevel)

  function update(patch) {
    setValues((current) => ({ ...current, ...patch }))
    setErrors((current) => {
      const next = { ...current }
      for (const key of Object.keys(patch)) delete next[key]
      return next
    })
    setSaved(false)
  }

  function toggleRole(code) {
    const selected = values.roles.includes(code)
    if (!selected && values.roles.length >= MAX_ROLES) return
    update({ roles: selected ? values.roles.filter((role) => role !== code) : [...values.roles, code] })
  }

  function changeLevel(level) {
    // Seviye değişince uyumsuz sınıf temizlenir; ortaokul/lise için okul ve sınıf herkese açık kalamaz.
    const patch = { educationLevel: level }
    if (!getStagesForLevel(level).some((stage) => stage.code === values.educationStage)) patch.educationStage = ''
    if (isProtectedLevel(level)) {
      if (values.schoolVisibility === 'everyone') patch.schoolVisibility = 'friends'
      if (values.gradeVisibility === 'everyone') patch.gradeVisibility = 'friends'
    }
    update(patch)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setSaving(true)
    const { data, error } = await updateMyProfileDetails(values)
    setSaving(false)
    if (error) {
      setFormError(getSocialErrorMessage(error, 'Bilgilerin kaydedilemedi. Lütfen tekrar dene.'))
      return
    }
    // Sunucunun kaydettiği hâl gösterilir (ör. düzeltilmiş görünürlük veya temizlenmiş sınıf).
    setValues(data)
    onSaved(data)
    setSaved(true)
  }

  function textField(field, placeholder) {
    const id = `profile-detail-${field}`
    return (
      <div className="room-field">
        <label htmlFor={id}>
          {TEXT_FIELDS[field]} <span className="room-field-optional">(isteğe bağlı)</span>
        </label>
        <input
          id={id}
          type="text"
          maxLength={DETAIL_TEXT_MAX}
          placeholder={placeholder}
          value={values[field]}
          onChange={(event) => update({ [field]: event.target.value })}
          aria-invalid={errors[field] ? 'true' : undefined}
          aria-describedby={errors[field] ? `${id}-error` : undefined}
        />
        {errors[field] && (
          <p id={`${id}-error`} className="room-field-error">
            {errors[field]}
          </p>
        )}
      </div>
    )
  }

  // Katalog alanı (üniversite, bölüm): listeden seçilirse kimlik, "Listede yok" ile elle girilirse metin.
  function catalogField({ field, idField, options, placeholder, searchPlaceholder }) {
    const id = `profile-detail-${field}`
    const selected = values[idField] || values[field]
    return (
      <div className="room-field">
        <label htmlFor={id}>
          {TEXT_FIELDS[field]} <span className="room-field-optional">(isteğe bağlı)</span>
        </label>
        <SearchableSelect
          id={id}
          options={options}
          value={selected}
          valueLabel={(text) => text}
          onChange={(optionId) => update({ [idField]: optionId, [field]: '' })}
          allowCustom
          onCustom={(text) => update({ [idField]: '', [field]: text.slice(0, DETAIL_TEXT_MAX) })}
          placeholder={placeholder}
          searchPlaceholder={searchPlaceholder}
          clearable
          clearLabel={`${TEXT_FIELDS[field]} bilgisini kaldır`}
          aria-invalid={errors[field] ? 'true' : undefined}
          aria-describedby={`${id}-hint${errors[field] ? ` ${id}-error` : ''}`}
        />
        <p id={`${id}-hint`} className="profile-hint">
          {values[idField] || !values[field] ? 'Listede yoksa yazıp ekleyebilirsin.' : 'Elle eklendi.'}
        </p>
        {errors[field] && (
          <p id={`${id}-error`} className="room-field-error">
            {errors[field]}
          </p>
        )}
      </div>
    )
  }

  return (
    <form className="room-form profile-details-form" onSubmit={handleSubmit} noValidate>
      <p className="profile-hint">Tüm alanlar isteğe bağlı. Yeni bilgiler varsayılan olarak yalnızca sana görünür.</p>

      <fieldset className="profile-section">
        <legend className="profile-legend-with-info">
          Akademik ve mesleki roller <span className="room-field-optional">(en fazla {MAX_ROLES})</span>
          <InfoTooltip label="Roller">
            Roller ve kurum bilgileri senin beyanındır; doğrulanmış unvan veya yetki anlamına gelmez.
          </InfoTooltip>
        </legend>
        <div className="profile-role-options">
          {ROLES.map((role) => {
            const checked = values.roles.includes(role.code)
            const disabled = !checked && values.roles.length >= MAX_ROLES
            return (
              <label
                key={role.code}
                className={`profile-chip-option${checked ? ' profile-chip-option--checked' : ''}${disabled ? ' profile-chip-option--disabled' : ''}`}
              >
                <input type="checkbox" checked={checked} disabled={disabled} onChange={() => toggleRole(role.code)} />
                <Icon name={role.icon} size={16} />
                {role.label}
              </label>
            )
          })}
        </div>
        {errors.roles && <p className="room-field-error">{errors.roles}</p>}
        <VisibilitySelect
          id="profile-roles-visibility"
          value={values.rolesVisibility}
          onChange={(value) => update({ rolesVisibility: value })}
        />
      </fieldset>

      <fieldset className="profile-section">
        <legend>Eğitim bilgileri</legend>
        <div className="room-field">
          <label htmlFor="profile-detail-level">
            Eğitim seviyesi <span className="room-field-optional">(isteğe bağlı)</span>
          </label>
          <SearchableSelect
            id="profile-detail-level"
            options={EDUCATION_LEVEL_OPTIONS}
            value={values.educationLevel}
            onChange={changeLevel}
            placeholder="Belirtme"
            clearable
            clearLabel="Eğitim seviyesini kaldır"
          />
        </div>

        {stages.length > 0 && (
          <div className="room-field">
            <label htmlFor="profile-detail-stage">
              Sınıf / dönem <span className="room-field-optional">(isteğe bağlı)</span>
            </label>
            <SearchableSelect
              id="profile-detail-stage"
              options={stageOptionsForLevel(values.educationLevel)}
              value={values.educationStage}
              onChange={(stage) => update({ educationStage: stage })}
              placeholder="Belirtme"
              clearable
              clearLabel="Sınıfı kaldır"
            />
          </div>
        )}

        {catalogField({
          field: 'department',
          idField: 'departmentId',
          options: DEPARTMENT_OPTIONS,
          placeholder: 'Bölüm seç',
          searchPlaceholder: 'Bölüm veya kısaltma ara (ör. CNG, EEE)',
        })}
        <VisibilitySelect
          id="profile-education-visibility"
          label="Seviye ve bölümü kimler görebilir"
          value={values.educationVisibility}
          onChange={(value) => update({ educationVisibility: value })}
        />

        {catalogField({
          field: 'university',
          idField: 'universityId',
          options: UNIVERSITY_OPTIONS,
          placeholder: 'Üniversite seç',
          searchPlaceholder: 'Üniversite veya kısaltma ara (ör. ODTÜ, METU)',
        })}
        <VisibilitySelect
          id="profile-school-visibility"
          label="Okulu kimler görebilir"
          value={values.schoolVisibility}
          protectedField={protectedLevel}
          onChange={(value) => update({ schoolVisibility: value })}
        />

        {stages.length > 0 && (
          <VisibilitySelect
            id="profile-grade-visibility"
            label="Sınıfı kimler görebilir"
            info="Sınıf yalnızca eğitim seviyeni de görebilen kişilere gösterilir."
            value={values.gradeVisibility}
            protectedField={protectedLevel}
            onChange={(value) => update({ gradeVisibility: value })}
          />
        )}

        {protectedLevel && (
          <p className="profile-hint profile-hint--notice">
            Ortaokul ve lisede okul ve sınıf en fazla arkadaşlarınla paylaşılabilir; lobi aramasında ve filtrelerde
            kullanılmaz.
          </p>
        )}
      </fieldset>

      <fieldset className="profile-section">
        <legend>Mesleki bilgiler</legend>
        {textField('company', 'ör. Örnek Yazılım')}
        {textField('expertise', 'ör. Veri bilimi')}
        <VisibilitySelect
          id="profile-work-visibility"
          value={values.workVisibility}
          onChange={(value) => update({ workVisibility: value })}
        />
      </fieldset>

      <fieldset className="profile-section">
        <legend>Diller</legend>
        <div className="room-field">
          <label htmlFor="profile-detail-language">
            Konuştuğun diller <span className="room-field-optional">(en fazla {MAX_LANGUAGES})</span>
          </label>
          <SearchableSelect
            id="profile-detail-language"
            options={LANGUAGE_OPTIONS}
            value={values.languages}
            onChange={(languages) => update({ languages })}
            multiple
            maxSelected={MAX_LANGUAGES}
            placeholder="Dil seç"
            searchPlaceholder="Dil ara"
          />
        </div>
        <VisibilitySelect
          id="profile-languages-visibility"
          value={values.languagesVisibility}
          onChange={(value) => update({ languagesVisibility: value })}
        />
      </fieldset>

      {formError && (
        <p className="room-alert room-alert--error" role="alert">
          {formError}
        </p>
      )}
      {saved && (
        <p className="profile-status" role="status">
          Bilgilerin ve paylaşım ayarların kaydedildi.
        </p>
      )}

      <button type="submit" className="room-button room-button--primary profile-save" disabled={saving}>
        {saving ? 'Kaydediliyor…' : 'Kaydet'}
      </button>
    </form>
  )
}

// Roller, eğitim, mesleki bilgiler ve diller. Ayrı RPC ile kaydedilir; temel profil formunu etkilemez.
function ProfileDetailsForm() {
  const [state, setState] = useState({ status: 'loading', details: null, error: '' })
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true
    fetchMyProfileDetails().then(({ data, error }) => {
      if (!active) return
      if (error) {
        setState({ status: 'error', details: null, error: getSocialErrorMessage(error, 'Bilgilerin yüklenemedi.') })
        return
      }
      setState({ status: 'ready', details: data, error: '' })
    })
    return () => {
      active = false
    }
  }, [reloadToken])

  return (
    <Card className="profile-details-card" aria-labelledby="profile-details-title">
      <h2 id="profile-details-title" className="card-title">
        Eğitim, iş ve diller
      </h2>

      {state.status === 'loading' && <p role="status">Bilgilerin yükleniyor…</p>}

      {state.status === 'error' && (
        <div className="room-alert room-alert--error" role="alert">
          <p>{state.error}</p>
          <button
            type="button"
            className="room-button"
            onClick={() => {
              setState({ status: 'loading', details: null, error: '' })
              setReloadToken((token) => token + 1)
            }}
          >
            Tekrar dene
          </button>
        </div>
      )}

      {state.status === 'ready' && (
        <DetailsFields
          initial={state.details}
          onSaved={(details) => setState({ status: 'ready', details, error: '' })}
        />
      )}
    </Card>
  )
}

export default ProfileDetailsForm
