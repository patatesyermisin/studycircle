import { useState } from 'react'
import Card from '../../components/Card'
import Icon from '../../components/Icon'

function JoinByCodeForm({ disabled, onJoin }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const normalized = code.replace(/[^a-zA-Z0-9]/g, '')
    if (normalized.length === 0) {
      setError('Davet kodunu yaz.')
      return
    }
    setError('')
    const joined = await onJoin(normalized)
    if (joined) setCode('')
  }

  return (
    <Card className="room-form-card" aria-labelledby="join-code-title">
      <h2 id="join-code-title" className="card-title">
        <Icon name="target" size={22} />
        Davet koduyla katıl
      </h2>
      <form className="room-form room-form--inline" onSubmit={handleSubmit} noValidate>
        <div className="room-field">
          <label htmlFor="join-code-input" className="visually-hidden">
            Davet kodu
          </label>
          <input
            id="join-code-input"
            type="text"
            autoComplete="off"
            spellCheck={false}
            placeholder="XXXX-XXXX-XXXX"
            maxLength={20}
            value={code}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'join-code-error' : undefined}
            onChange={(event) => {
              setCode(event.target.value)
              setError('')
            }}
          />
          {error && (
            <p id="join-code-error" className="room-field-error">
              {error}
            </p>
          )}
        </div>
        <button type="submit" className="room-button room-button--primary" disabled={disabled}>
          Katıl
        </button>
      </form>
    </Card>
  )
}

export default JoinByCodeForm
