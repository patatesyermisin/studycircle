import { useMemo, useState } from 'react'
import Card from '../components/Card'
import Icon from '../components/Icon'
import InfoTooltip from '../components/InfoTooltip'
import GoalItem, { GOAL_TITLE_MAX_LENGTH } from '../features/goals/GoalItem'
import GoalProgress from '../features/goals/GoalProgress'
import useGoalList from '../hooks/useGoalList'
import { addDays, formatDateLong, todayKey } from '../lib/dates'
import '../features/goals/goals.css'
import '../features/rooms/rooms.css'
import './GoalsPage.css'

// Son 90 gün ve tüm gelecek hedefler (en fazla 500). Daha eski hedefler bu sayfada listelenmez.
const HISTORY_DAYS = 90

const FILTERS = [
  { id: 'all', label: 'Tümü' },
  { id: 'today', label: 'Bugün' },
  { id: 'upcoming', label: 'Yaklaşan' },
  { id: 'pending', label: 'Bekleyen' },
  { id: 'completed', label: 'Tamamlanan' },
]

function matchesFilter(goal, filter, today) {
  if (filter === 'today') return goal.goalDate === today
  if (filter === 'upcoming') return goal.goalDate > today
  if (filter === 'pending') return !goal.completed
  if (filter === 'completed') return goal.completed
  return true
}

function groupTitle(date, today) {
  if (date === today) return 'Bugün'
  if (date === addDays(today, 1)) return 'Yarın'
  if (date === addDays(today, -1)) return 'Dün'
  return formatDateLong(date)
}

// Hedefler: ana sayfadaki Bugünkü Odak ile aynı goals kayıtları.
function GoalsPage({ userId, onGoalsChanged }) {
  const [today] = useState(todayKey)
  const [filter, setFilter] = useState('all')
  const [title, setTitle] = useState('')
  const [goalDate, setGoalDate] = useState(today)
  const [saving, setSaving] = useState(false)
  const list = useGoalList(userId, { from: addDays(today, -HISTORY_DAYS), onChange: onGoalsChanged })

  const todayGoals = list.goals.filter((goal) => goal.goalDate === today)
  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((item) => [item.id, list.goals.filter((goal) => matchesFilter(goal, item.id, today)).length])),
    [list.goals, today],
  )

  // Tarihe göre gruplar: önce bugün ve gelecek (yakından uzağa), sonra geçmiş (yeniden eskiye).
  const groups = useMemo(() => {
    const filtered = list.goals.filter((goal) => matchesFilter(goal, filter, today))
    const byDate = new Map()
    for (const goal of filtered) {
      if (!byDate.has(goal.goalDate)) byDate.set(goal.goalDate, [])
      byDate.get(goal.goalDate).push(goal)
    }
    const dates = [...byDate.keys()]
    const upcoming = dates.filter((date) => date >= today).sort()
    const past = dates.filter((date) => date < today).sort().reverse()
    return [
      ...upcoming.map((date) => ({ date, past: false, goals: byDate.get(date) })),
      ...past.map((date) => ({ date, past: true, goals: byDate.get(date) })),
    ]
  }, [list.goals, filter, today])

  async function handleCreate(event) {
    event.preventDefault()
    if (!title.trim() || !goalDate || saving) return
    setSaving(true)
    const ok = await list.addGoal(title, goalDate)
    setSaving(false)
    if (ok) setTitle('')
  }

  return (
    <div className="page goals-page">
      <header className="page-header">
        <h1 className="page-title">Hedefler</h1>
      </header>

      <Card className="card--green goals-create" aria-labelledby="goals-create-title">
        <div className="goals-create-row">
          <h2 id="goals-create-title" className="visually-hidden">
            Yeni hedef
          </h2>
          <form className="goal-create-form" onSubmit={handleCreate}>
            <label htmlFor="goal-create-title" className="visually-hidden">
              Hedef
            </label>
            <input
              id="goal-create-title"
              type="text"
              placeholder="ör. Calculus 3 soru seti"
              maxLength={GOAL_TITLE_MAX_LENGTH}
              value={title}
              disabled={list.status !== 'ready' || saving}
              onChange={(event) => setTitle(event.target.value)}
            />
            <label htmlFor="goal-create-date" className="visually-hidden">
              Tarih
            </label>
            <input
              id="goal-create-date"
              type="date"
              required
              value={goalDate}
              disabled={list.status !== 'ready' || saving}
              onChange={(event) => setGoalDate(event.target.value)}
            />
            <button
              type="submit"
              className="room-button room-button--primary"
              disabled={list.status !== 'ready' || saving || !title.trim() || !goalDate}
            >
              {saving ? 'Ekleniyor…' : 'Hedef ekle'}
            </button>
          </form>
          <div className="goals-today">
            <GoalProgress
              label="Bugün"
              completed={todayGoals.filter((goal) => goal.completed).length}
              total={todayGoals.length}
            />
          </div>
        </div>
      </Card>

      <Card className="goals-list-card" aria-labelledby="goals-list-title">
        <div className="card-header">
          <h2 id="goals-list-title" className="card-title">
            <Icon name="calendar" size={22} />
            Hedeflerim
            <InfoTooltip label="Hedeflerim">Son {HISTORY_DAYS} günün ve gelecekteki hedeflerin listelenir.</InfoTooltip>
          </h2>
          <div className="segmented" role="group" aria-label="Hedef filtresi">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`segmented-option${filter === item.id ? ' is-active' : ''}`}
                aria-pressed={filter === item.id}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
                <span className="segmented-count">{counts[item.id] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>

        {list.actionError && (
          <p className="room-alert room-alert--error" role="alert">
            {list.actionError}
          </p>
        )}

        {list.status === 'loading' && (
          <div className="goals-skeletons" aria-label="Hedefler yükleniyor">
            <div className="skeleton" />
            <div className="skeleton" />
            <div className="skeleton" />
          </div>
        )}

        {list.status === 'error' && (
          <div className="state-panel" role="alert">
            <p>{list.loadError}</p>
            <button type="button" className="room-button" onClick={list.reload}>
              Tekrar dene
            </button>
          </div>
        )}

        {list.status === 'ready' && groups.length === 0 && (
          <div className="state-panel">
            <Icon name="target" size={28} />
            <p>
              {filter === 'all'
                ? 'Henüz hedefin yok.'
                : 'Bu filtrede hedef yok.'}
            </p>
          </div>
        )}

        {list.status === 'ready' &&
          groups.map((group) => {
            const done = group.goals.filter((goal) => goal.completed).length
            return (
              <section key={group.date} className={`goals-group${group.past ? ' is-past' : ''}`} aria-label={groupTitle(group.date, today)}>
                <h3 className="goals-group-title">
                  {groupTitle(group.date, today)}
                  {group.past && <span className="goals-group-tag">Geçmiş</span>}
                  <span className="goals-group-count">
                    {done}/{group.goals.length}
                  </span>
                </h3>
                <ul className="goal-list-plain">
                  {group.goals.map((goal) => (
                    <GoalItem
                      key={goal.id}
                      goal={goal}
                      pending={list.pendingIds.has(goal.id)}
                      onToggle={list.toggleGoal}
                      onEdit={list.editGoal}
                      onDelete={list.removeGoal}
                    />
                  ))}
                </ul>
              </section>
            )
          })}
      </Card>
    </div>
  )
}

export default GoalsPage
