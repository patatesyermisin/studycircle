import Card from '../../components/Card'
import Icon from '../../components/Icon'
import InfoTooltip from '../../components/InfoTooltip'
import { STATS_INFO } from '../../lib/statsCopy'
import { formatDateLong, formatDuration } from '../../lib/dates'
import StudyBarChart from '../stats/StudyBarChart'
import './WeeklyProgressCard.css'

// Bu haftanın (pazartesi–pazar) gerçek çalışma süreleri; yalnızca odak süresi (mola hariç).
function WeeklyProgressCard({ days, todayKey, status, onRetry, onOpenProgress, className = '' }) {
  const totalSeconds = days.reduce((sum, day) => sum + day.seconds, 0)
  const bestDay = days.reduce((best, day) => (day.seconds > (best?.seconds ?? 0) ? day : best), null)

  return (
    <Card className={`card--green weekly-progress ${className}`} aria-labelledby="weekly-progress-title">
      <div className="card-header">
        <h2 id="weekly-progress-title" className="card-title">
          <Icon name="chart" size={22} />
          Bu hafta
          <InfoTooltip label="Bu hafta">{STATS_INFO.focusOnly}</InfoTooltip>
        </h2>
        {onOpenProgress && (
          <button type="button" className="card-link" onClick={onOpenProgress}>
            Gelişim
            <Icon name="chevronRight" size={16} />
          </button>
        )}
      </div>

      {status === 'loading' && <div className="skeleton weekly-progress-skeleton" aria-label="Yükleniyor" />}
      {status === 'error' && (
        <div className="state-panel" role="alert">
          <p>Haftalık çalışma süren yüklenemedi.</p>
          <button type="button" className="room-button" onClick={onRetry}>
            Tekrar dene
          </button>
        </div>
      )}

      {status === 'ready' && (
        <>
          <p className="weekly-progress-total">{formatDuration(totalSeconds)}</p>
          <StudyBarChart days={days} variant="week" todayKey={todayKey} />
          <p className="weekly-progress-summary">
            {bestDay ? `En çok: ${formatDateLong(bestDay.date)}, ${formatDuration(bestDay.seconds)}` : 'Bu hafta henüz çalışma yok.'}
          </p>
        </>
      )}
    </Card>
  )
}

export default WeeklyProgressCard
