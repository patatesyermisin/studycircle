import { useState } from 'react'
import Card from '../../components/Card'
import Icon from '../../components/Icon'
import './TodayFocusCard.css'

function TodayFocusCard({ goals, onAddGoal, onToggleGoal, inputRef, className = '' }) {
  const [draft, setDraft] = useState('')
  const completedCount = goals.filter((goal) => goal.completed).length

  function handleSubmit(event) {
    event.preventDefault()
    onAddGoal(draft)
    setDraft('')
  }

  return (
    <Card className={`today-focus ${className}`} aria-labelledby="today-focus-title">
      <div className="card-header">
        <h2 id="today-focus-title" className="card-title">
          <Icon name="target" size={22} />
          Bugünkü Odak
        </h2>
        {goals.length > 0 && (
          <span className="today-focus-count">
            {completedCount}/{goals.length} tamamlandı
          </span>
        )}
      </div>

      {goals.length > 0 ? (
        <ul className="goal-list">
          {goals.map((goal) => (
            <li key={goal.id}>
              <label className="goal-item">
                <span className="goal-text">
                  <span className="goal-title">{goal.title}</span>
                  {goal.detail && <span className="goal-detail">{goal.detail}</span>}
                </span>
                <input
                  type="checkbox"
                  className="goal-checkbox"
                  checked={goal.completed}
                  onChange={() => onToggleGoal(goal.id)}
                />
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <p className="goal-empty">Bugün için henüz hedefin yok. Küçük bir hedefle başlayabilirsin.</p>
      )}

      <form className="goal-form" onSubmit={handleSubmit}>
        <label htmlFor="new-goal" className="visually-hidden">
          Yeni hedef
        </label>
        <input
          id="new-goal"
          ref={inputRef}
          type="text"
          placeholder="Yeni hedef ekle"
          maxLength={80}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit" aria-label="Hedefi ekle" disabled={!draft.trim()}>
          <Icon name="plus" size={20} />
        </button>
      </form>
    </Card>
  )
}

export default TodayFocusCard
