import Card from '../../components/Card'
import Icon from '../../components/Icon'
import InfoTooltip from '../../components/InfoTooltip'
import { STATS_INFO } from '../../lib/statsCopy'
import Sprout from '../../components/illustrations/Sprout'
import StreakMeter from '../stats/StreakMeter'
import './StreakCard.css'

// Gerçek günlük seri (gün başına en az 10 dk odak). Veri yoksa sıfır gösterilir.
function StreakCard({ stats, status, onRetry, className = '' }) {
  return (
    <Card className={`card--green streak-card ${className}`} aria-labelledby="streak-title">
      <div className="card-header">
        <h2 id="streak-title" className="card-title">
          <Icon name="flame" size={22} />
          Günlük seri
          <InfoTooltip label="Günlük seri">{STATS_INFO.streak}</InfoTooltip>
        </h2>
      </div>
      <div className="streak-card-content">
        {status === 'loading' && <div className="skeleton streak-card-skeleton" aria-label="Yükleniyor" />}
        {status === 'error' && (
          <div className="state-panel" role="alert">
            <p>Serin yüklenemedi.</p>
            <button type="button" className="room-button" onClick={onRetry}>
              Tekrar dene
            </button>
          </div>
        )}
        {status === 'ready' && stats && (
          <StreakMeter
            currentStreak={stats.currentStreak}
            longestStreak={stats.longestStreak}
            todaySeconds={stats.todaySeconds}
            thresholdSeconds={stats.streakThresholdSeconds}
            compact
          />
        )}
      </div>
      <Sprout className="streak-card-art" />
    </Card>
  )
}

export default StreakCard
