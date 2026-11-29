import Card from '../../components/Card'
import InfoTooltip from '../../components/InfoTooltip'
import { STATS_INFO } from '../../lib/statsCopy'
import { formatMinutes } from '../../lib/format'
import { STUDY_STATUS_LABELS, formatClock } from '../../lib/studyTime'

const TIMER_LABELS = {
  idle: 'Çalışmaya hazır olduğunda başla',
  focus: 'Çalışma süresi',
  break: 'Mola süresi',
}

function StudyControls({ status, currentSeconds, todaySeconds, busy, onStartFocus, onStartBreak, onEndSession }) {
  return (
    <Card className={`study-controls study-controls--${status}`} aria-labelledby="study-controls-title">
      <h2 id="study-controls-title" className="study-controls-title">
        Senin oturumun
      </h2>

      <p className="study-controls-status">
        <span className={`status-pill status-pill--${status}`}>{STUDY_STATUS_LABELS[status]}</span>
      </p>

      <p className="study-controls-timer" aria-live="off">
        {formatClock(status === 'idle' ? 0 : currentSeconds)}
      </p>
      <p className="study-controls-timer-label">{TIMER_LABELS[status]}</p>

      <div className="study-controls-actions">
        {status === 'idle' && (
          <button type="button" className="room-button room-button--primary room-button--large" disabled={busy} onClick={onStartFocus}>
            Çalışmaya başla
          </button>
        )}
        {status === 'focus' && (
          <button type="button" className="room-button room-button--primary room-button--large" disabled={busy} onClick={onStartBreak}>
            Molaya geç
          </button>
        )}
        {status === 'break' && (
          <button type="button" className="room-button room-button--primary room-button--large" disabled={busy} onClick={onStartFocus}>
            Çalışmaya dön
          </button>
        )}
        {status !== 'idle' && (
          <button type="button" className="room-button" disabled={busy} onClick={onEndSession}>
            Oturumu bitir
          </button>
        )}
      </div>

      <p className="study-controls-today">
        Bugün toplam: <strong>{formatMinutes(Math.floor(todaySeconds / 60))}</strong>
        <InfoTooltip label="Bugün toplam">{STATS_INFO.focusOnly}</InfoTooltip>
      </p>
    </Card>
  )
}

export default StudyControls
