import { useState } from 'react'

function PasswordField({ id, label, error, hint, ...inputProps }) {
  const [visible, setVisible] = useState(false)
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ')

  return (
    <div className="auth-field">
      <label htmlFor={id} className="auth-label">
        {label}
      </label>
      <div className="auth-password">
        <input
          id={id}
          className="auth-input"
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          {...inputProps}
        />
        <button
          type="button"
          className="auth-password-toggle"
          aria-label={visible ? `${label}: gizle` : `${label}: göster`}
          aria-controls={id}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? 'Gizle' : 'Göster'}
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="auth-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="auth-field-error">
          {error}
        </p>
      )}
    </div>
  )
}

export default PasswordField
