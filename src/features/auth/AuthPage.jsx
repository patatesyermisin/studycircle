import { useState } from 'react'
import ForestLandscape from '../../components/illustrations/ForestLandscape'
import LogoMark from '../../components/illustrations/LogoMark'
import LoginForm from './LoginForm'
import SignUpForm from './SignUpForm'
import useAuth from './useAuth'
import './AuthPage.css'

const COPY = {
  login: {
    title: 'Tekrar hoş geldin',
    subtitle: 'Çalışma arkadaşların seni bekliyor.',
    switchText: 'Hesabın yok mu?',
    switchAction: 'Kayıt ol',
  },
  signup: {
    title: 'Hesap oluştur',
    subtitle: 'Birlikte çalışmaya başlamak için birkaç bilgi yeterli.',
    switchText: 'Zaten hesabın var mı?',
    switchAction: 'Giriş yap',
  },
}

function AuthPage() {
  const { status } = useAuth()
  const [mode, setMode] = useState('login')
  const [confirmationEmail, setConfirmationEmail] = useState('')
  const isUnconfigured = status === 'unconfigured'
  const copy = COPY[mode]

  function switchMode() {
    setConfirmationEmail('')
    setMode((current) => (current === 'login' ? 'signup' : 'login'))
  }

  function handleNeedsEmailConfirmation(email) {
    setConfirmationEmail(email)
    setMode('login')
  }

  return (
    <div className="auth-page">
      <section className="auth-visual" aria-label="StudyCircle">
        <ForestLandscape className="auth-visual-art" />
        <div className="auth-visual-content">
          <LogoMark className="auth-visual-logo" />
          <p className="auth-visual-name">StudyCircle</p>
          <p className="auth-visual-slogan">Birlikte çalış, birlikte geliş.</p>
        </div>
      </section>

      <main className="auth-panel">
        <div className="auth-card">
          <div className="auth-brand">
            <LogoMark className="auth-brand-logo" />
            <span className="auth-brand-name">StudyCircle</span>
          </div>

          <h1 className="auth-title">{copy.title}</h1>
          <p className="auth-subtitle">{copy.subtitle}</p>

          {isUnconfigured && (
            <p className="auth-alert auth-alert--error" role="alert">
              Sunucu bağlantısı yapılandırılmamış. Giriş ve kayıt şu anda kullanılamıyor.
            </p>
          )}

          {confirmationEmail && (
            <p className="auth-alert auth-alert--info" role="status">
              Hesabın oluşturuldu. <strong>{confirmationEmail}</strong> adresine bir doğrulama
              bağlantısı gönderdik. Bağlantıya tıkladıktan sonra giriş yapabilirsin.
            </p>
          )}

          {mode === 'login' ? (
            <LoginForm
              key={confirmationEmail}
              disabled={isUnconfigured}
              initialEmail={confirmationEmail}
            />
          ) : (
            <SignUpForm
              disabled={isUnconfigured}
              onNeedsEmailConfirmation={handleNeedsEmailConfirmation}
            />
          )}

          <p className="auth-switch">
            {copy.switchText}{' '}
            <button type="button" className="auth-switch-button" onClick={switchMode}>
              {copy.switchAction}
            </button>
          </p>
        </div>
      </main>
    </div>
  )
}

export default AuthPage
