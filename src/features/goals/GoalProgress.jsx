import './goals.css'

// Hedef tamamlama ilerlemesi (ör. bugünkü hedefler).
function GoalProgress({ label, completed, total }) {
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0
  return (
    <div className="goal-progress">
      <div className="goal-progress-label">
        <span>{label}</span>
        <strong>{total > 0 ? `${completed}/${total} · %${percent}` : 'Hedef yok'}</strong>
      </div>
      <div
        className="goal-progress-bar"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div className={`goal-progress-fill${percent === 100 ? ' is-complete' : ''}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

export default GoalProgress
