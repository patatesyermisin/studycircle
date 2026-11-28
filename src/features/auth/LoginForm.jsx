import { useState } from 'react'
import { getAuthErrorMessage } from './authErrors'
import FormField from './FormField'
import PasswordField from './PasswordField'
import useAuth from './useAuth'
import { validateLogin } from './validation'

const FIELD_ORDER = ['email', 'password']

function LoginForm({ disabled, initialEmail = '' }) {
  const { signIn } = useAuth()
  const [values, setValues] = useState({ email: initialEmail, password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function update(field) {
    return (event) => {
      const { value } = event.target
      setValues((current) => ({ ...current, [field]: value }))
      setErrors((current) => ({ ...current, [field]: undefined }))
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const nextErrors = validateLogin(values)
    setErrors(nextErrors)
    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field])
    if (firstInvalid) {
      document.getElementById(`login-${firstInvalid}`)?.focus()
      return
    }

    setSubmitting(true)
    const { error } = await signIn({ email: values.email.trim(), password: values.password })
    setSubmitting(false)

    // Başarılı girişte oturum değişir ve uygulama ana sayfaya geçer.
    if (error) setFormError(getAuthErrorMessage(error))
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="auth-alert auth-alert--error" role="alert">
          {formError}
        </p>
      )}

      <FormField
        id="login-email"
        label="E-posta adresi"
        type="email"
        autoComplete="email"
        inputMode="email"
        value={values.email}
        onChange={update('email')}
        error={errors.email}
        disabled={disabled || submitting}
      />

      <PasswordField
        id="login-password"
        label="Şifre"
        autoComplete="current-password"
        value={values.password}
        onChange={update('password')}
        error={errors.password}
        disabled={disabled || submitting}
      />

      <button type="submit" className="auth-submit" disabled={disabled || submitting}>
        {submitting ? 'Giriş yapılıyor…' : 'Giriş yap'}
      </button>
    </form>
  )
}

export default LoginForm
