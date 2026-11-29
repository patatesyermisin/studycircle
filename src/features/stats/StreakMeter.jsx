import Icon from '../../components/Icon'
import './stats.css'

// Günlük seri: alev, mevcut seri, en uzun seri ve bugünkü ilerleme (10 dk eşiği).
// Bugünkü eşik dolunca küçük bir kutlama animasyonu oynar (hareket azaltma tercihine uyar).
function StreakMeter({ currentStreak, longestStreak, todaySeconds, thresholdSeconds, compact = false }) {
  const thresholdMinutes = Math.round(thresholdSeconds / 60)
  const todayMinutes = Math.min(Math.floor(todaySeconds / 60), thresholdMinutes)
  const done = todaySeconds >= thresholdSeconds
  const percent = Math.min(100, Math.round((todaySeconds / thresholdSeconds) * 100))

  let message
  if (done) message = 'Bugün seriye eklendi.'
  else message = `Bugün için ${thresholdMinutes - todayMinutes} dk kaldı.`

  return (
    <div className={`streak-meter${done ? ' streak-meter--done' : ''}${compact ? ' streak-meter--compact' : ''}`}>
      <div className="streak-meter-main">
        <span className={`streak-meter-flame${currentStreak > 0 ? ' is-active' : ''}`} aria-hidden="true">
          <Icon name="flame" size={compact ? 30 : 40} />
          {done && <span className="streak-meter-sparkle" />}
        </span>
        <div>
          <p className="streak-meter-days">
            {currentStreak} <span>günlük seri</span>
          </p>
          <p className="streak-meter-best">En uzun seri: {longestStreak} gün</p>
        </div>
      </div>
      <div className="streak-meter-progress">
        <div className="streak-meter-progress-label">
          <span>Bugün</span>
          <strong>
            {todayMinutes}/{thresholdMinutes} dk
          </strong>
        </div>
        <div
          className="streak-meter-bar"
          role="progressbar"
          aria-label="Bugünkü seri ilerlemesi"
          aria-valuemin={0}
          aria-valuemax={thresholdMinutes}
          aria-valuenow={todayMinutes}
          aria-valuetext={`${todayMinutes} / ${thresholdMinutes} dakika`}
        >
          <div className="streak-meter-bar-fill" style={{ width: `${percent}%` }} />
        </div>
        <p className="streak-meter-message" role="status">
          {message}
        </p>
      </div>
    </div>
  )
}

export default StreakMeter
