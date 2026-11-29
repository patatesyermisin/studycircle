import { useState } from 'react'
import Icon from '../../components/Icon'
import './goals.css'

export const GOAL_TITLE_MAX_LENGTH = 120

// Tek hedef satırı: tamamla/geri aç, düzenle (başlık + tarih), sil. Hedefler ve Takvim ortak kullanır.
function GoalItem({ goal, pending, onToggle, onEdit, onDelete, showDate = false, dateLabel }) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(goal.title)
  const [goalDate, setGoalDate] = useState(goal.goalDate)
  const [saving, setSaving] = useState(false)

  async function handleSave(event) {
    event.preventDefault()
    if (!title.trim() || saving) return
    setSaving(true)
    const ok = await onEdit(goal.id, { title: title.trim(), goalDate })
    setSaving(false)
    if (ok) setEditing(false)
  }

  function startEditing() {
    setTitle(goal.title)
    setGoalDate(goal.goalDate)
    setEditing(true)
  }

  if (editing) {
    return (
      <li className="goal-row goal-row--editing">
        <form className="goal-edit-form" onSubmit={handleSave}>
          <label className="visually-hidden" htmlFor={`goal-edit-title-${goal.id}`}>
            Hedef başlığı
          </label>
          <input
            id={`goal-edit-title-${goal.id}`}
            type="text"
            maxLength={GOAL_TITLE_MAX_LENGTH}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            autoFocus
          />
          <label className="visually-hidden" htmlFor={`goal-edit-date-${goal.id}`}>
            Hedef tarihi
          </label>
          <input
            id={`goal-edit-date-${goal.id}`}
            type="date"
            required
            value={goalDate}
            onChange={(event) => setGoalDate(event.target.value)}
          />
          <div className="goal-edit-actions">
            <button type="submit" className="room-button room-button--primary" disabled={saving || !title.trim() || !goalDate}>
              {saving ? 'Kaydediliyor…' : 'Kaydet'}
            </button>
            <button type="button" className="room-button" onClick={() => setEditing(false)} disabled={saving}>
              Vazgeç
            </button>
          </div>
        </form>
      </li>
    )
  }

  return (
    <li className={`goal-row${goal.completed ? ' is-done' : ''}`}>
      <label className="goal-row-main">
        <input
          type="checkbox"
          className="goal-row-check"
          checked={goal.completed}
          disabled={pending}
          onChange={() => onToggle(goal.id)}
        />
        <span className="goal-row-text">
          <span className="goal-row-title">{goal.title}</span>
          {showDate && <span className="goal-row-date">{dateLabel}</span>}
        </span>
      </label>
      <div className="goal-row-actions">
        <button
          type="button"
          className="goal-row-icon"
          aria-label={`"${goal.title}" hedefini düzenle`}
          title="Düzenle"
          disabled={pending}
          onClick={startEditing}
        >
          <Icon name="pencil" size={17} />
        </button>
        <button
          type="button"
          className="goal-row-icon goal-row-icon--danger"
          aria-label={`"${goal.title}" hedefini sil`}
          title="Sil"
          disabled={pending}
          onClick={() => {
            if (window.confirm(`"${goal.title}" hedefi silinsin mi?`)) onDelete(goal.id)
          }}
        >
          <Icon name="trash" size={17} />
        </button>
      </div>
    </li>
  )
}

export default GoalItem
