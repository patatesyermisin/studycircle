import { useState } from 'react'
import { getAuthErrorMessage } from './authErrors'
import FormField from './FormField'
import PasswordField from './PasswordField'
import useAuth from './useAuth'
import { DISPLAY_NAME_MAX_LENGTH, PASSWORD_MIN_LENGTH, validateSignUp } from './validation'

const FIELD_ORDER = ['displayName', 'email', 'password', 'passwordConfirm']

function SignUpForm({ disabled, onNeedsEmailConfirmation }) {
  const { signUp } = useAuth()
  const [values, setValues] = useState({
    displayName: '',
    email: '',
    password: '',
    passwordConfirm: '',
  })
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

    const nextErrors = validateSignUp(values)
    setErrors(nextErrors)
    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field])
    if (firstInvalid) {
      document.getElementById(`signup-${firstInvalid}`)?.focus()
      return
    }

    const email = values.email.trim()
    setSubmitting(true)
    const result = await signUp({
      displayName: values.displayName.trim(),
      email,
      password: values.password,
    })
    setSubmitting(false)

    if (result.error) {
      setFormError(getAuthErrorMessage(result.error))
      return
    }
    if (result.alreadyRegistered) {
      setFormError(getAuthErrorMessage({ code: 'user_already_exists' }))
      return
    }
    // E-posta doğrulaması kapalıyken oturum hemen açılır ve uygulama ana sayfaya geçer.
    // Doğrulama açılırsa oturum gelmez; kullanıcı bilgilendirilir.
    if (result.needsEmailConfirmation) onNeedsEmailConfirmation(email)
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="auth-alert auth-alert--error" role="alert">
          {formError}
        </p>
      )}

      <FormField
        id="signup-displayName"
        label="Görünen ad"
        type="text"
        autoComplete="nickname"
        maxLength={DISPLAY_NAME_MAX_LENGTH}
        hint="Diğer öğrenciler seni bu adla görecek."
        value={values.displayName}
        onChange={update('displayName')}
        error={errors.displayName}
        disabled={disabled || submitting}
      />

      <FormField
        id="signup-email"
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
        id="signup-password"
        label="Şifre"
        autoComplete="new-password"
        hint={`En az ${PASSWORD_MIN_LENGTH} karakter.`}
        value={values.password}
        onChange={update('password')}
        error={errors.password}
        disabled={disabled || submitting}
      />

      <PasswordField
        id="signup-passwordConfirm"
        label="Şifre tekrar"
        autoComplete="new-password"
        value={values.passwordConfirm}
        onChange={update('passwordConfirm')}
        error={errors.passwordConfirm}
        disabled={disabled || submitting}
      />

      <button type="submit" className="auth-submit" disabled={disabled || submitting}>
        {submitting ? 'Hesap oluşturuluyor…' : 'Hesap oluştur'}
      </button>
    </form>
  )
}

export default SignUpForm
