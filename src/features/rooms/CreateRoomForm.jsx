import { useState } from 'react'
import Card from '../../components/Card'
import Icon from '../../components/Icon'
import SearchableSelect from '../../components/SearchableSelect'
import { MAX_TOPIC_TAGS, topicTextFromTags } from '../../lib/catalog/topicTags'
import { LANGUAGE_OPTIONS, TOPIC_TAG_OPTIONS } from '../../lib/selectOptions'

const LIMITS = { nameMin: 3, nameMax: 60, topicMin: 2, topicMax: 60, descriptionMax: 300 }
const CAPACITY_OPTIONS = Array.from({ length: 19 }, (_, index) => {
  const count = index + 2
  return { value: String(count), label: `${count} kişi` }
})

// Etiket seçildiyse özel konu açıklaması isteğe bağlıdır; boşsa veritabanındaki konu metni
// (zorunlu alan, 2–60 karakter) etiket adlarından oluşturulur.
function topicText(values) {
  const custom = values.topic.trim()
  return custom || topicTextFromTags(values.topicTags)
}

function validate(values) {
  const errors = {}
  const name = values.name.trim()
  const topic = values.topic.trim()

  if (name.length < LIMITS.nameMin) errors.name = `Lobi adı en az ${LIMITS.nameMin} karakter olmalı.`
  if (values.topicTags.length === 0 && topic.length < LIMITS.topicMin) {
    errors.topic = 'En az bir çalışma konusu etiketi seç veya konuyu yaz (en az 2 karakter).'
  } else if (topic.length > 0 && topic.length < LIMITS.topicMin) {
    errors.topic = `Özel konu açıklaması en az ${LIMITS.topicMin} karakter olmalı.`
  }
  if (values.description.length > LIMITS.descriptionMax) {
    errors.description = `Açıklama en fazla ${LIMITS.descriptionMax} karakter olabilir.`
  }
  return errors
}

function CreateRoomForm({ disabled, onCreate }) {
  const [values, setValues] = useState({
    name: '',
    topic: '',
    topicTags: [],
    description: '',
    capacity: 8,
    visibility: 'public',
    language: '',
  })
  const [errors, setErrors] = useState({})

  function set(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    // Etiket seçimi konu hatasını da giderir.
    setErrors((current) => ({ ...current, [field === 'topicTags' ? 'topic' : field]: undefined }))
  }

  function update(field) {
    return (event) => set(field, event.target.value)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    const firstInvalid = ['name', 'topic', 'description'].find((field) => nextErrors[field])
    if (firstInvalid) {
      document.getElementById(firstInvalid === 'topic' ? 'create-room-tags' : `create-room-${firstInvalid}`)?.focus()
      return
    }

    await onCreate({
      name: values.name.trim(),
      topic: topicText(values),
      topicTags: values.topicTags,
      description: values.description.trim(),
      capacity: values.capacity,
      visibility: values.visibility,
      language: values.language || null,
    })
  }

  function fieldProps(field) {
    return {
      id: `create-room-${field}`,
      value: values[field],
      onChange: update(field),
      disabled,
      'aria-invalid': errors[field] ? true : undefined,
      'aria-describedby': errors[field] ? `create-room-${field}-error` : undefined,
    }
  }

  return (
    <Card className="room-form-card" aria-labelledby="create-room-title">
      <h2 id="create-room-title" className="card-title">
        <Icon name="plus" size={22} />
        Lobi oluştur
      </h2>

      <form className="room-form" onSubmit={handleSubmit} noValidate>
        <div className="room-field">
          <label htmlFor="create-room-name">Lobi adı</label>
          <input type="text" maxLength={LIMITS.nameMax} placeholder="ör. Akşam Kütüphanesi" {...fieldProps('name')} />
          {errors.name && <p id="create-room-name-error" className="room-field-error">{errors.name}</p>}
        </div>

        <div className="room-field">
          <label htmlFor="create-room-tags">
            Çalışma konuları <span className="room-field-optional">(en fazla {MAX_TOPIC_TAGS})</span>
          </label>
          <SearchableSelect
            id="create-room-tags"
            options={TOPIC_TAG_OPTIONS}
            value={values.topicTags}
            onChange={(tags) => set('topicTags', tags)}
            multiple
            maxSelected={MAX_TOPIC_TAGS}
            placeholder="Konu etiketi seç"
            searchPlaceholder="Konu ara (ör. Calculus, CNG, Python)"
            disabled={disabled}
            aria-invalid={errors.topic ? 'true' : undefined}
            aria-describedby={errors.topic ? 'create-room-topic-error' : undefined}
          />
        </div>

        <div className="room-field">
          <label htmlFor="create-room-topic">
            Konu açıklaması{' '}
            <span className="room-field-optional">({values.topicTags.length > 0 ? 'isteğe bağlı' : 'etiket yoksa zorunlu'})</span>
          </label>
          <input type="text" maxLength={LIMITS.topicMax} placeholder="ör. Calculus I vize hazırlığı" {...fieldProps('topic')} />
          {errors.topic && <p id="create-room-topic-error" className="room-field-error">{errors.topic}</p>}
        </div>

        <div className="room-field">
          <label htmlFor="create-room-description">
            Açıklama <span className="room-field-optional">(isteğe bağlı)</span>
          </label>
          <textarea rows={2} maxLength={LIMITS.descriptionMax} {...fieldProps('description')} />
          {errors.description && (
            <p id="create-room-description-error" className="room-field-error">{errors.description}</p>
          )}
        </div>

        <div className="room-field">
          <label htmlFor="create-room-capacity">Kapasite</label>
          <SearchableSelect
            id="create-room-capacity"
            options={CAPACITY_OPTIONS}
            value={String(values.capacity)}
            onChange={(capacity) => set('capacity', Number(capacity))}
            searchable={false}
            disabled={disabled}
          />
        </div>

        <div className="room-field">
          <label htmlFor="create-room-language">
            Çalışma dili <span className="room-field-optional">(isteğe bağlı)</span>
          </label>
          <SearchableSelect
            id="create-room-language"
            options={LANGUAGE_OPTIONS}
            value={values.language}
            onChange={(language) => set('language', language)}
            placeholder="Belirtme"
            searchPlaceholder="Dil ara"
            clearable
            clearLabel="Çalışma dilini kaldır"
            disabled={disabled}
          />
        </div>

        <fieldset className="room-visibility" disabled={disabled}>
          <legend>Erişim</legend>
          <label className="room-visibility-option">
            <input
              type="radio"
              name="room-visibility"
              value="public"
              checked={values.visibility === 'public'}
              onChange={update('visibility')}
            />
            <span>
              <strong>Herkese açık</strong>
              <span className="room-visibility-hint">Lobi listesinde görünür.</span>
            </span>
          </label>
          <label className="room-visibility-option">
            <input
              type="radio"
              name="room-visibility"
              value="private"
              checked={values.visibility === 'private'}
              onChange={update('visibility')}
            />
            <span>
              <strong>Davetli</strong>
              <span className="room-visibility-hint">Yalnızca davet koduyla katılınabilir.</span>
            </span>
          </label>
        </fieldset>

        <button type="submit" className="room-button room-button--primary" disabled={disabled}>
          Lobi oluştur ve katıl
        </button>
      </form>
    </Card>
  )
}

export default CreateRoomForm
