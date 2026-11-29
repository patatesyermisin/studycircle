import { useState } from 'react'
import Card from '../../components/Card'
import Icon from '../../components/Icon'
import './TodayFocusCard.css'

const GOAL_TITLE_MAX_LENGTH = 120

function TodayFocusCard({
  goals,
  status,
  loadError,
  actionError,
  pendingIds,
  onAddGoal,
  onToggleGoal,
  onDeleteGoal,
  onRetry,
  onOpenGoals,
  inputRef,
  className = '',
}) {
  const [draft, setDraft] = useState('')
  const [saving, setSaving] = useState(false)
  const completedCount = goals.filter((goal) => goal.completed).length
  const isReady = status === 'ready'
  const progress = goals.length > 0 ? Math.round((completedCount / goals.length) * 100) : 0

  async function handleSubmit(event) {
    event.preventDefault()
    if (!draft.trim() || saving) return

    setSaving(true)
    const saved = await onAddGoal(draft)
    setSaving(false)
    // Kayıt başarısızsa yazılan metin korunur, kullanıcı tekrar deneyebilir.
    if (saved) setDraft('')
  }

  return (
    <Card className={`today-focus ${className}`} aria-labelledby="today-focus-title">
      <div className="card-header today-focus-header">
        <h2 id="today-focus-title" className="card-title">
          <Icon name="target" size={22} />
          Bugünkü Odak
        </h2>
        {isReady && goals.length > 0 && (
          <span className="today-focus-count">
            {completedCount}/{goals.length} tamamlandı
          </span>
        )}
        {onOpenGoals && (
          <button type="button" className="card-link" onClick={onOpenGoals}>
            Tüm hedefler
            <Icon name="chevronRight" size={16} />
          </button>
        )}
      </div>

      {isReady && goals.length > 0 && (
        <div className="today-focus-progress" aria-hidden="true">
          <span className="today-focus-progress-bar" style={{ width: `${progress}%` }} />
        </div>
      )}

      <div className="today-focus-body">
        {status === 'loading' && (
          <p className="goal-status" role="status">
            Hedeflerin yükleniyor…
          </p>
        )}

        {status === 'error' && (
          <div className="goal-status goal-status--error" role="alert">
            <p>{loadError}</p>
            <button type="button" className="goal-retry" onClick={onRetry}>
              Tekrar dene
            </button>
          </div>
        )}

        {isReady && goals.length === 0 && (
          <p className="goal-status">Bugün için hedef yok.</p>
        )}

        {isReady && goals.length > 0 && (
          <ul className="goal-list" aria-label="Bugünkü hedefler">
            {goals.map((goal) => {
              const pending = pendingIds.has(goal.id)
              return (
                <li key={goal.id} className={`goal-item${goal.completed ? ' is-done' : ''}`}>
                  <label className="goal-label">
                    <span className="goal-title">{goal.title}</span>
                    <input
                      type="checkbox"
                      className="goal-checkbox"
                      checked={goal.completed}
                      disabled={pending}
                      onChange={() => onToggleGoal(goal.id)}
                    />
                  </label>
                  <button
                    type="button"
                    className="goal-delete"
                    aria-label={`"${goal.title}" hedefini sil`}
                    title="Hedefi sil"
                    disabled={pending}
                    onClick={() => onDeleteGoal(goal.id)}
                  >
                    <Icon name="trash" size={18} />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {actionError && (
        <p className="goal-action-error" role="alert">
          {actionError}
        </p>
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
          maxLength={GOAL_TITLE_MAX_LENGTH}
          value={draft}
          disabled={!isReady || saving}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button
          type="submit"
          aria-label={saving ? 'Hedef kaydediliyor' : 'Hedefi ekle'}
          disabled={!isReady || saving || !draft.trim()}
        >
          <Icon name="plus" size={20} />
        </button>
      </form>
    </Card>
  )
}

export default TodayFocusCard
