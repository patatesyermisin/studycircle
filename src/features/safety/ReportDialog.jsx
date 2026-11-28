import { useEffect, useRef, useState } from 'react'
import { REPORT_DETAILS_MAX, REPORT_REASONS, reportUser } from '../../lib/dmApi'
import { getSocialErrorMessage } from '../../lib/socialErrors'
import '../profile/ProfileDialog.css'
import '../rooms/rooms.css'
import './safety.css'

// Profil veya kendine gelen bir DM mesajı için şikâyet. Kimlik ve mesajın sana ait konuşmada olduğu
// sunucuda doğrulanır; kanıt sunucuda saklanır. Şikâyetler başka kullanıcılara gösterilmez.
// Not: Şikâyetin kaydedilmesi henüz bir moderatör tarafından incelendiği anlamına gelmez.
function ReportDialog({ userId, displayName, messageId = null, onClose }) {
  const dialogRef = useRef(null)
  const [reason, setReason] = useState('')
  const [details, setDetails] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!reason) {
      setError('Lütfen bir şikâyet nedeni seç.')
      return
    }
    setError('')
    setSending(true)
    const { error: reportError } = await reportUser({ userId, reason, details: details.trim(), messageId })
    setSending(false)
    if (reportError) {
      setError(getSocialErrorMessage(reportError, 'Şikâyet gönderilemedi. Lütfen tekrar dene.'))
      return
    }
    setDone(true)
  }

  return (
    <dialog ref={dialogRef} className="profile-dialog" aria-labelledby="report-dialog-title" onClose={onClose}>
      <div className="profile-dialog-body">
        <button
          type="button"
          className="profile-dialog-close"
          aria-label="Şikâyet penceresini kapat"
          onClick={() => dialogRef.current?.close()}
        >
          ×
        </button>
        <h2 id="report-dialog-title" className="report-title">
          {messageId ? 'Mesajı şikâyet et' : `${displayName} adlı kullanıcıyı şikâyet et`}
        </h2>

        {done ? (
          <>
            <p role="status">
              Şikâyetin kaydedildi. Teşekkürler. Bu kişiyle iletişimi kesmek istersen onu engelleyebilirsin.
            </p>
            <button type="button" className="room-button room-button--primary" onClick={() => dialogRef.current?.close()}>
              Kapat
            </button>
          </>
        ) : (
          <form className="room-form" onSubmit={handleSubmit}>
            <fieldset className="room-visibility">
              <legend>Neden</legend>
              {REPORT_REASONS.map((option) => (
                <label key={option.value} className="room-visibility-option">
                  <input
                    type="radio"
                    name="report-reason"
                    value={option.value}
                    checked={reason === option.value}
                    onChange={() => setReason(option.value)}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </fieldset>

            <div className="room-field">
              <label htmlFor="report-details">
                Açıklama <span className="room-field-optional">(isteğe bağlı)</span>
              </label>
              <textarea
                id="report-details"
                rows={3}
                maxLength={REPORT_DETAILS_MAX}
                value={details}
                onChange={(event) => setDetails(event.target.value)}
              />
              <p className="report-hint">{REPORT_DETAILS_MAX - details.length} karakter kaldı</p>
            </div>

            {error && (
              <p className="room-alert room-alert--error" role="alert">
                {error}
              </p>
            )}

            <p className="report-hint">
              Şikâyetin gizlidir; şikâyet ettiğin kişiye veya başka kullanıcılara gösterilmez.
            </p>

            <button type="submit" className="room-button room-button--primary" disabled={sending}>
              {sending ? 'Gönderiliyor…' : 'Şikâyeti gönder'}
            </button>
          </form>
        )}
      </div>
    </dialog>
  )
}

export default ReportDialog
