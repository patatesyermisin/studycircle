import '../rooms/rooms.css'

// Arkadaşlık durumuna uygun butonlar. onAction('send' | 'accept' | 'reject' | 'cancel' | 'remove').
// allowRemove: "Arkadaşlıktan çıkar" yalnızca profil penceresinde gösterilir (yanlışlıkla tıklamayı önlemek için).
function FriendActionButtons({ relation, displayName, busy, onAction, allowRemove = false }) {
  if (relation === 'self') return null

  if (relation === 'none') {
    return (
      <button type="button" className="room-button room-button--primary" disabled={busy} onClick={() => onAction('send')}>
        Arkadaş ekle
      </button>
    )
  }

  if (relation === 'outgoing') {
    return (
      <div className="friend-actions">
        <span className="friend-actions-note">İstek gönderildi</span>
        <button type="button" className="room-button" disabled={busy} onClick={() => onAction('cancel')}>
          İsteği iptal et
        </button>
      </div>
    )
  }

  if (relation === 'incoming') {
    return (
      <div className="friend-actions">
        <button type="button" className="room-button room-button--primary" disabled={busy} onClick={() => onAction('accept')}>
          Kabul et
        </button>
        <button type="button" className="room-button" disabled={busy} onClick={() => onAction('reject')}>
          Reddet
        </button>
      </div>
    )
  }

  if (relation === 'friends' && allowRemove) {
    return (
      <button
        type="button"
        className="room-button"
        disabled={busy}
        onClick={() => {
          if (window.confirm(`${displayName} arkadaş listenden çıkarılsın mı?`)) onAction('remove')
        }}
      >
        Arkadaşlıktan çıkar
      </button>
    )
  }

  if (relation === 'friends') return <span className="friend-actions-note">Arkadaşsınız</span>

  return null
}

export default FriendActionButtons
