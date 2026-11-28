import { useState } from 'react'
import Card from '../../components/Card'
import Icon from '../../components/Icon'

const LIMITS = { nameMin: 3, nameMax: 60, topicMin: 2, topicMax: 60, descriptionMax: 300 }
const CAPACITY_OPTIONS = Array.from({ length: 19 }, (_, index) => index + 2)

function validate(values) {
  const errors = {}
  const name = values.name.trim()
  const topic = values.topic.trim()

  if (name.length < LIMITS.nameMin) errors.name = `Lobi adı en az ${LIMITS.nameMin} karakter olmalı.`
  if (topic.length < LIMITS.topicMin) errors.topic = `Çalışma konusu en az ${LIMITS.topicMin} karakter olmalı.`
  if (values.description.length > LIMITS.descriptionMax) {
    errors.description = `Açıklama en fazla ${LIMITS.descriptionMax} karakter olabilir.`
  }
  return errors
}

function CreateRoomForm({ disabled, onCreate }) {
  const [values, setValues] = useState({
    name: '',
    topic: '',
    description: '',
    capacity: 8,
    visibility: 'public',
  })
  const [errors, setErrors] = useState({})

  function update(field) {
    return (event) => {
      const value = field === 'capacity' ? Number(event.target.value) : event.target.value
      setValues((current) => ({ ...current, [field]: value }))
      setErrors((current) => ({ ...current, [field]: undefined }))
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    const firstInvalid = ['name', 'topic', 'description'].find((field) => nextErrors[field])
    if (firstInvalid) {
      document.getElementById(`create-room-${firstInvalid}`)?.focus()
      return
    }

    await onCreate({
      name: values.name.trim(),
      topic: values.topic.trim(),
      description: values.description.trim(),
      capacity: values.capacity,
      visibility: values.visibility,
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
          <label htmlFor="create-room-topic">Ders veya çalışma konusu</label>
          <input type="text" maxLength={LIMITS.topicMax} placeholder="ör. Matematik" {...fieldProps('topic')} />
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
          <select id="create-room-capacity" value={values.capacity} onChange={update('capacity')} disabled={disabled}>
            {CAPACITY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option} kişi
              </option>
            ))}
          </select>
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
