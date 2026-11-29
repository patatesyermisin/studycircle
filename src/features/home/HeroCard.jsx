import Card from '../../components/Card'
import ForestLandscape from '../../components/illustrations/ForestLandscape'
import { formatDuration } from '../../lib/dates'
import './HeroCard.css'

// Karşılama kartı: orman illüstrasyonu üzerinde bugünkü gerçek odak süresi ve hedef ilerlemesi.
// İstatistik yüklenemezse yalnızca günün mesajı gösterilir (sahte değer yok).
function HeroCard({ className = '', todaySeconds = null, goalsDone = 0, goalsTotal = 0, inRoom = false }) {
  return (
    <Card className={`hero-card ${className}`} aria-labelledby="hero-card-title">
      <ForestLandscape className="hero-card-art" />
      <div className="hero-card-overlay">
        <p id="hero-card-title" className="hero-card-quote">
          Küçük, düzenli adımlar büyük gelişimler getirir.
        </p>
        <dl className="hero-card-stats">
          <div className="hero-card-stat">
            <dt>Bugünkü odaklanma</dt>
            <dd>{todaySeconds === null ? '—' : formatDuration(todaySeconds)}</dd>
          </div>
          <div className="hero-card-stat">
            <dt>Bugünkü hedefler</dt>
            <dd>{goalsTotal === 0 ? 'Henüz yok' : `${goalsDone}/${goalsTotal} tamam`}</dd>
          </div>
        </dl>
        {inRoom && <p className="hero-card-live">Şu an çalışıyorsun</p>}
      </div>
    </Card>
  )
}

export default HeroCard
