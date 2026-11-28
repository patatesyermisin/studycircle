import { PRESENCE_LABELS } from '../../lib/friendsApi'
import '../rooms/rooms.css'
import './friends.css'

// Arkadaşın yaklaşık durumu: Çalışıyor / Molada / Çevrim içi / Çevrim dışı (renk + metin).
function PresenceBadge({ presence }) {
  if (!presence || !PRESENCE_LABELS[presence]) return null
  return <span className={`status-pill status-pill--${presence}`}>{PRESENCE_LABELS[presence]}</span>
}

export default PresenceBadge
