import LogoMark from '../../components/illustrations/LogoMark'
import './AuthLoading.css'

// Oturum kontrol edilirken gösterilir. Kısa sürede biterse görünmesin diye gecikmeli belirir.
function AuthLoading() {
  return (
    <div className="auth-loading" role="status">
      <LogoMark className="auth-loading-logo" />
      <span className="auth-loading-text">Oturum kontrol ediliyor…</span>
    </div>
  )
}

export default AuthLoading
