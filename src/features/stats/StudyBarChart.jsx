import { WEEKDAY_SHORT, formatDateLong, formatDateShort, formatDuration, parseDateKey, weekdayIndex } from '../../lib/dates'
import './stats.css'

// Günlük çalışma süresi çubuk grafiği (ek paket yok). days: [{ date: 'YYYY-MM-DD', seconds }].
// variant 'week': gün adları ve dakika değerleri; 'month': gün numaraları (5 günde bir etiket).
// Ekran okuyucular için aynı veriler gizli bir tabloda verilir; grafik dekoratiftir.
function StudyBarChart({ days, variant = 'week', todayKey, caption }) {
  const maxSeconds = Math.max(...days.map((day) => day.seconds), 60)
  const bestSeconds = Math.max(...days.map((day) => day.seconds), 0)

  return (
    <figure className={`study-chart study-chart--${variant}`}>
      <div className="study-chart-bars" aria-hidden="true">
        {days.map((day, index) => {
          const height = day.seconds > 0 ? Math.max((day.seconds / maxSeconds) * 100, 4) : 0
          const isToday = day.date === todayKey
          const isBest = bestSeconds > 0 && day.seconds === bestSeconds
          const showLabel = variant === 'week' || index % 5 === 0 || isToday
          const minutes = Math.floor(day.seconds / 60)
          return (
            <div key={day.date} className="study-chart-column" title={`${formatDateLong(day.date)}: ${formatDuration(day.seconds)}`}>
              {variant === 'week' && <span className="study-chart-value">{minutes > 0 ? `${minutes} dk` : ''}</span>}
              <div className="study-chart-track">
                <div
                  className={`study-chart-bar${isBest ? ' is-best' : ''}${isToday ? ' is-today' : ''}`}
                  style={{ height: `${height}%` }}
                />
              </div>
              <span className={`study-chart-label${isToday ? ' is-today' : ''}`}>
                {showLabel ? (variant === 'week' ? WEEKDAY_SHORT[weekdayIndex(day.date)] : parseDateKey(day.date).getDate()) : ''}
              </span>
            </div>
          )
        })}
      </div>
      {caption && <figcaption className="study-chart-caption">{caption}</figcaption>}
      <table className="visually-hidden">
        <caption>{caption ?? 'Günlük çalışma süreleri'}</caption>
        <thead>
          <tr>
            <th scope="col">Gün</th>
            <th scope="col">Çalışma süresi</th>
          </tr>
        </thead>
        <tbody>
          {days.map((day) => (
            <tr key={day.date}>
              <th scope="row">{variant === 'week' ? formatDateLong(day.date) : formatDateShort(day.date)}</th>
              <td>{formatDuration(day.seconds)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

export default StudyBarChart
