import Card from '../../components/Card'
import DemoBadge from '../../components/DemoBadge'
import Icon from '../../components/Icon'
import { formatMinutes } from '../../lib/format'
import './WeeklyProgressCard.css'

function WeeklyProgressCard({ days, className = '' }) {
  const totalMinutes = days.reduce((sum, day) => sum + day.minutes, 0)
  const maxMinutes = Math.max(...days.map((day) => day.minutes), 1)
  const bestDay = days.reduce((best, day) => (day.minutes > best.minutes ? day : best), days[0])
  const summary = `Bu hafta toplam ${formatMinutes(totalMinutes)} çalıştın. En çok ${bestDay.fullLabel} günü çalıştın: ${formatMinutes(bestDay.minutes)}.`

  return (
    <Card className={`card--green weekly-progress ${className}`} aria-labelledby="weekly-progress-title">
      <div className="card-header">
        <h2 id="weekly-progress-title" className="card-title">
          <Icon name="chart" size={22} />
          Bu Haftaki Gelişimin
        </h2>
        <DemoBadge />
      </div>

      <p className="weekly-progress-total">{formatMinutes(totalMinutes)}</p>

      <div className="weekly-chart" role="img" aria-label={summary}>
        {days.map((day) => (
          <div key={day.id} className="weekly-chart-column">
            <div className="weekly-chart-track">
              <div
                className={`weekly-chart-bar${day.id === bestDay.id ? ' is-best' : ''}`}
                style={{ height: `${(day.minutes / maxMinutes) * 100}%` }}
                title={`${day.fullLabel}: ${formatMinutes(day.minutes)}`}
              />
            </div>
            <span className="weekly-chart-label" aria-hidden="true">
              {day.label}
            </span>
          </div>
        ))}
      </div>

      <p className="weekly-progress-summary">
        En çok çalıştığın gün: <strong>{bestDay.fullLabel}</strong> ({formatMinutes(bestDay.minutes)})
      </p>
    </Card>
  )
}

export default WeeklyProgressCard
