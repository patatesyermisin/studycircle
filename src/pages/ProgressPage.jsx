import { useState } from 'react'
import Card from '../components/Card'
import Icon from '../components/Icon'
import InfoTooltip from '../components/InfoTooltip'
import { STATS_INFO } from '../lib/statsCopy'
import GoalProgress from '../features/goals/GoalProgress'
import StatTile from '../features/stats/StatTile'
import StreakMeter from '../features/stats/StreakMeter'
import StudyBarChart from '../features/stats/StudyBarChart'
import useStudyStats from '../hooks/useStudyStats'
import { formatDateLong, formatDateShort, formatDuration, formatTime } from '../lib/dates'
import { goalTotals, lastDays } from '../lib/statsView'
import '../features/rooms/rooms.css'
import '../features/stats/stats.css'
import './ProgressPage.css'

const SESSION_STATUS = { completed: 'Tamamlandı', interrupted: 'Bağlantı koptu', active: 'Devam ediyor' }

// Gelişim: yalnızca kullanıcının kendi çalışma geçmişi (sunucu auth.uid() ile süzer). Mola hariç.
function ProgressPage({ studyRoom }) {
  const statsKey = `${studyRoom.room?.id ?? ''}:${studyRoom.myState?.status ?? ''}`
  const { stats, status, error, reload } = useStudyStats(statsKey)
  const [range, setRange] = useState('week')

  if (status === 'loading' && !stats) {
    return (
      <div className="page progress-page">
        <header className="page-header">
          <h1 className="page-title">Gelişim</h1>
        </header>
        <div className="progress-skeleton-grid" aria-label="İstatistikler yükleniyor">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="skeleton progress-skeleton-tile" />
          ))}
        </div>
        <div className="skeleton progress-skeleton-chart" />
      </div>
    )
  }

  if (status === 'error' && !stats) {
    return (
      <div className="page progress-page">
        <header className="page-header">
          <h1 className="page-title">Gelişim</h1>
        </header>
        <div className="state-panel" role="alert">
          <p>{error}</p>
          <button type="button" className="room-button" onClick={reload}>
            Tekrar dene
          </button>
        </div>
      </div>
    )
  }

  const chartDays = lastDays(stats, range === 'week' ? 7 : 30)
  const chartTotal = chartDays.reduce((sum, day) => sum + day.seconds, 0)
  const activeDays = chartDays.filter((day) => day.seconds >= 60).length
  const goalDays = range === 'week' ? stats.goalDays.slice(-7) : stats.goalDays
  const goals = goalTotals(goalDays)
  const average = stats.studyDays > 0 ? Math.round(stats.totalSeconds / stats.studyDays) : 0
  const empty = stats.totalSeconds === 0

  return (
    <div className="page progress-page">
      <header className="page-header">
        <h1 className="page-title page-title--with-info">
          Gelişim
          <InfoTooltip label="Gelişim">{STATS_INFO.focusOnly}</InfoTooltip>
        </h1>
      </header>

      <section aria-label="Özet" className="stat-grid">
        <StatTile icon="clock" label="Toplam" value={formatDuration(stats.totalSeconds)} />
        <StatTile icon="chart" label="Bu hafta" value={formatDuration(stats.weekSeconds)} />
        <StatTile icon="calendar" label="Bu ay" value={formatDuration(stats.monthSeconds)} />
        <StatTile icon="target" label="Günlük ortalama" value={formatDuration(average)} info={STATS_INFO.average} />
        <StatTile icon="flame" label="Mevcut seri" value={`${stats.currentStreak} gün`} tone="wood" info={STATS_INFO.streak} />
        <StatTile icon="star" label="En uzun seri" value={`${stats.longestStreak} gün`} tone="wood" />
      </section>

      {empty && (
        <div className="state-panel">
          <Icon name="chart" size={28} />
          <p>Henüz çalışma kaydın yok. Bir çalışma odasında sayacı başlattığında burada görünür.</p>
        </div>
      )}

      <div className="progress-grid">
        <Card className="card--green progress-chart-card" aria-labelledby="progress-chart-title">
          <div className="card-header">
            <h2 id="progress-chart-title" className="card-title">
              <Icon name="chart" size={22} />
              {range === 'week' ? 'Son 7 gün' : 'Son 30 gün'}
            </h2>
            <div className="segmented" role="group" aria-label="Grafik aralığı">
              <button
                type="button"
                className={`segmented-option${range === 'week' ? ' is-active' : ''}`}
                aria-pressed={range === 'week'}
                onClick={() => setRange('week')}
              >
                Haftalık
              </button>
              <button
                type="button"
                className={`segmented-option${range === 'month' ? ' is-active' : ''}`}
                aria-pressed={range === 'month'}
                onClick={() => setRange('month')}
              >
                Aylık
              </button>
            </div>
          </div>
          <p className="progress-chart-total">
            {formatDuration(chartTotal)} <span>· {activeDays} gün</span>
          </p>
          <StudyBarChart days={chartDays} variant={range} todayKey={stats.today} />
        </Card>

        <Card className="progress-streak-card" aria-labelledby="progress-streak-title">
          <h2 id="progress-streak-title" className="card-title">
            <Icon name="flame" size={22} />
            Günlük seri
            <InfoTooltip label="Günlük seri">{STATS_INFO.streak}</InfoTooltip>
          </h2>
          <StreakMeter
            currentStreak={stats.currentStreak}
            longestStreak={stats.longestStreak}
            todaySeconds={stats.todaySeconds}
            thresholdSeconds={stats.streakThresholdSeconds}
          />
        </Card>

        <Card className="progress-goals-card" aria-labelledby="progress-goals-title">
          <h2 id="progress-goals-title" className="card-title">
            <Icon name="target" size={22} />
            Hedef tamamlama
          </h2>
          <GoalProgress
            label={range === 'week' ? 'Son 7 gün' : 'Son 30 gün'}
            completed={goals.completed}
            total={goals.total}
          />
          <div className="progress-goal-days" aria-label="Günlük hedef tamamlama">
            {goalDays.slice(-7).map((day) => (
              <div key={day.date} className="progress-goal-day" title={`${formatDateLong(day.date)}: ${day.completed}/${day.total}`}>
                <span className="progress-goal-day-value">{day.total > 0 ? `${day.completed}/${day.total}` : '—'}</span>
                <span className="progress-goal-day-label">{formatDateShort(day.date)}</span>
              </div>
            ))}
          </div>
          <p className="progress-note">
            Tüm zamanlar: {stats.completedGoals}/{stats.totalGoals}
          </p>
        </Card>

        <Card className="progress-sessions-card" aria-labelledby="progress-sessions-title">
          <h2 id="progress-sessions-title" className="card-title">
            <Icon name="clock" size={22} />
            Son oturumlar
          </h2>
          {stats.recentSessions.length === 0 ? (
            <p className="progress-note">Henüz çalışma oturumun yok.</p>
          ) : (
            <ul className="progress-sessions">
              {stats.recentSessions.map((session) => (
                <li key={session.id} className="progress-session">
                  <div className="progress-session-main">
                    <span className="progress-session-date">
                      {new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', weekday: 'short' }).format(
                        new Date(session.startedAt),
                      )}
                    </span>
                    <span className="progress-session-time">
                      {formatTime(session.startedAt)}
                      {session.endedAt ? `–${formatTime(session.endedAt)}` : ''}
                    </span>
                    {session.roomName && <span className="progress-session-room">{session.roomName}</span>}
                  </div>
                  <div className="progress-session-side">
                    <strong>{session.status === 'active' ? '—' : formatDuration(session.focusSeconds ?? 0)}</strong>
                    <span className={`progress-session-status progress-session-status--${session.status}`}>
                      {SESSION_STATUS[session.status] ?? session.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}

export default ProgressPage
