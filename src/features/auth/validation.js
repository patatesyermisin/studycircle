const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const DISPLAY_NAME_MIN_LENGTH = 2
export const DISPLAY_NAME_MAX_LENGTH = 40
export const PASSWORD_MIN_LENGTH = 8
// Supabase şifreleri en fazla 72 karakter olarak işler.
export const PASSWORD_MAX_LENGTH = 72

function validateEmail(email) {
  const trimmed = email.trim()
  if (!trimmed) return 'E-posta adresini yaz.'
  if (!EMAIL_PATTERN.test(trimmed)) return 'Geçerli bir e-posta adresi yaz (ör. ad@ornek.com).'
  return undefined
}

export function validateSignUp({ displayName, email, password, passwordConfirm }) {
  const errors = {}
  const name = displayName.trim()

  if (!name) errors.displayName = 'Görünen adını yaz.'
  else if (name.length < DISPLAY_NAME_MIN_LENGTH) {
    errors.displayName = `Görünen ad en az ${DISPLAY_NAME_MIN_LENGTH} karakter olmalı.`
  } else if (name.length > DISPLAY_NAME_MAX_LENGTH) {
    errors.displayName = `Görünen ad en fazla ${DISPLAY_NAME_MAX_LENGTH} karakter olabilir.`
  }

  const emailError = validateEmail(email)
  if (emailError) errors.email = emailError

  if (!password) errors.password = 'Bir şifre belirle.'
  else if (password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Şifre en az ${PASSWORD_MIN_LENGTH} karakter olmalı.`
  } else if (password.length > PASSWORD_MAX_LENGTH) {
    errors.password = `Şifre en fazla ${PASSWORD_MAX_LENGTH} karakter olabilir.`
  }

  if (!passwordConfirm) errors.passwordConfirm = 'Şifreni tekrar yaz.'
  else if (password !== passwordConfirm) errors.passwordConfirm = 'Şifreler birbiriyle eşleşmiyor.'

  return errors
}

export function validateLogin({ email, password }) {
  const errors = {}

  const emailError = validateEmail(email)
  if (emailError) errors.email = emailError

  if (!password) errors.password = 'Şifreni yaz.'

  return errors
}
