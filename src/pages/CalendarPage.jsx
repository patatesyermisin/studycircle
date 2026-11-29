import { useEffect, useMemo, useRef, useState } from 'react'
import Card from '../components/Card'
import Icon from '../components/Icon'
import InfoTooltip from '../components/InfoTooltip'
import { STATS_INFO } from '../lib/statsCopy'
import GoalItem, { GOAL_TITLE_MAX_LENGTH } from '../features/goals/GoalItem'
import GoalProgress from '../features/goals/GoalProgress'
import useGoalList from '../hooks/useGoalList'
import { WEEKDAY_SHORT, addDays, formatDateLong, formatDuration, formatMonthTitle, monthGrid, parseDateKey, todayKey } from '../lib/dates'
import { STREAK_THRESHOLD_SECONDS, fetchMyStudyDays } from '../lib/statsApi'
import '../features/goals/goals.css'
import '../features/rooms/rooms.css'
import './CalendarPage.css'

// Yoğunluk: 0 → çalışma yok; 1 → < 10 dk; 2 → < 30 dk; 3 → < 60 dk; 4 → 60 dk ve üstü.
function intensity(seconds) {
  if (!seconds) return 0
  if (seconds < STREAK_THRESHOLD_SECONDS) return 1
  if (seconds < 1800) return 2
  if (seconds < 3600) return 3
  return 4
}

// Ay görünümü için günlük odak süreleri (tek RPC; ay değişince yeniden).
function useStudyDays(from, to) {
  const [state, setState] = useState({ key: '', days: {}, error: '' })
  const key = `${from}:${to}`
  useEffect(() => {
    let active = true
    fetchMyStudyDays(from, to).then(({ data, error }) => {
      if (!active) return
      setState({ key, days: data ?? {}, error: error ? 'Çalışma süreleri yüklenemedi.' : '' })
    })
    return () => {
      active = false
    }
  }, [from, to, key])
  return { days: state.key === key ? state.days : {}, loading: state.key !== key, error: state.key === key ? state.error : '' }
}

// Takvim: Hedefler ve Gelişim ile aynı veriler (goals, study_intervals). Yeni etkinlik sistemi yok.
function CalendarPage({ userId, onGoalsChanged }) {
  const [today] = useState(todayKey)
  const [month, setMonth] = useState(() => {
    const date = parseDateKey(today)
    return { year: date.getFullYear(), index: date.getMonth() }
  })
  const [selected, setSelected] = useState(today)
  const [title, setTitle] = useState('')
  const [saving, setSaving] = useState(false)
  const gridRef = useRef(null)

  const cells = useMemo(() => monthGrid(month.year, month.index), [month])
  const from = cells[0].key
  const to = cells[cells.length - 1].key
  const study = useStudyDays(from, to)
  const list = useGoalList(userId, { from, to, onChange: onGoalsChanged })

  const goalsByDate = useMemo(() => {
    const map = new Map()
    for (const goal of list.goals) {
      if (!map.has(goal.goalDate)) map.set(goal.goalDate, [])
      map.get(goal.goalDate).push(goal)
    }
    return map
  }, [list.goals])

  const selectedGoals = goalsByDate.get(selected) ?? []
  const selectedSeconds = study.days[selected] ?? 0
  const monthStreakDays = cells.filter((cell) => cell.inMonth && (study.days[cell.key] ?? 0) >= STREAK_THRESHOLD_SECONDS).length

  function changeMonth(delta) {
    setMonth((current) => {
      const date = new Date(current.year, current.index + delta, 1)
      return { year: date.getFullYear(), index: date.getMonth() }
    })
  }

  function goToday() {
    const date = parseDateKey(today)
    setMonth({ year: date.getFullYear(), index: date.getMonth() })
    setSelected(today)
  }

  function select(key) {
    setSelected(key)
    const date = parseDateKey(key)
    if (date.getMonth() !== month.index || date.getFullYear() !== month.year) {
      setMonth({ year: date.getFullYear(), index: date.getMonth() })
    }
  }

  // Ok tuşlarıyla günler arasında gezinme (±1 gün, ±1 hafta).
  function handleGridKeyDown(event) {
    const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
    if (!(event.key in moves)) return
    event.preventDefault()
    const next = addDays(selected, moves[event.key])
    select(next)
    requestAnimationFrame(() => gridRef.current?.querySelector(`[data-date="${next}"]`)?.focus())
  }

  async function handleAdd(event) {
    event.preventDefault()
    if (!title.trim() || saving) return
    setSaving(true)
    const ok = await list.addGoal(title, selected)
    setSaving(false)
    if (ok) setTitle('')
  }

  return (
    <div className="page calendar-page">
      <header className="page-header">
        <h1 className="page-title">Takvim</h1>
      </header>

      <div className="calendar-layout">
        <Card className="calendar-card" aria-labelledby="calendar-title">
          <div className="calendar-toolbar">
            <button type="button" className="calendar-nav" aria-label="Önceki ay" onClick={() => changeMonth(-1)}>
              <Icon name="chevronLeft" size={20} />
            </button>
            <h2 id="calendar-title" className="calendar-title" aria-live="polite">
              {formatMonthTitle(month.year, month.index)}
            </h2>
            <button type="button" className="calendar-nav" aria-label="Sonraki ay" onClick={() => changeMonth(1)}>
              <Icon name="chevronRight" size={20} />
            </button>
            <button type="button" className="room-button calendar-today" onClick={goToday}>
              Bugün
            </button>
          </div>

          <div className="calendar-weekdays" aria-hidden="true">
            {WEEKDAY_SHORT.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="calendar-grid" ref={gridRef} onKeyDown={handleGridKeyDown}>
            {cells.map((cell) => {
              const seconds = study.days[cell.key] ?? 0
              const goals = goalsByDate.get(cell.key) ?? []
              const done = goals.filter((goal) => goal.completed).length
              const streakDay = seconds >= STREAK_THRESHOLD_SECONDS
              const isSelected = cell.key === selected
              const isToday = cell.key === today
              const label = [
                formatDateLong(cell.key),
                isToday ? 'bugün' : null,
                seconds > 0 ? `${formatDuration(seconds)} çalışma` : null,
                streakDay ? 'seri günü' : null,
                goals.length > 0 ? `${done}/${goals.length} hedef` : null,
              ]
                .filter(Boolean)
                .join(', ')
              return (
                <button
                  key={cell.key}
                  type="button"
                  data-date={cell.key}
                  className={`calendar-day calendar-day--i${intensity(seconds)}${cell.inMonth ? '' : ' is-outside'}${isSelected ? ' is-selected' : ''}${isToday ? ' is-today' : ''}`}
                  aria-label={label}
                  aria-pressed={isSelected}
                  aria-current={isToday ? 'date' : undefined}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => select(cell.key)}
                >
                  <span className="calendar-day-number">{cell.day}</span>
                  {streakDay && (
                    <span className="calendar-day-flame" aria-hidden="true">
                      <Icon name="flame" size={14} />
                    </span>
                  )}
                  {goals.length > 0 && (
                    <span className={`calendar-day-goals${done === goals.length ? ' is-done' : ''}`} aria-hidden="true">
                      {done}/{goals.length}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="calendar-footer">
            <div className="calendar-legend">
              <span aria-hidden="true">Az</span>
              {[1, 2, 3, 4].map((level) => (
                <span key={level} aria-hidden="true" className={`calendar-legend-swatch calendar-day--i${level}`} />
              ))}
              <span aria-hidden="true">Çok</span>
              <InfoTooltip label="Takvim renkleri">{STATS_INFO.calendar}</InfoTooltip>
            </div>
            <p className="calendar-summary">
              {study.loading ? 'Yükleniyor…' : study.error || `Bu ay ${monthStreakDays} seri günü`}
            </p>
          </div>
        </Card>

        <Card className="card--green calendar-day-card" aria-labelledby="calendar-day-title">
          <h2 id="calendar-day-title" className="calendar-day-title">
            {formatDateLong(selected)}
            {selected === today && <span className="calendar-today-tag">Bugün</span>}
          </h2>

          <div className="calendar-day-study">
            <Icon name="clock" size={20} />
            <strong className="calendar-day-seconds">{study.loading ? '…' : formatDuration(selectedSeconds)}</strong>
            <span className="calendar-day-seconds-label">çalışma</span>
            {selectedSeconds >= STREAK_THRESHOLD_SECONDS && (
              <span className="calendar-streak-tag">
                <Icon name="flame" size={14} /> Seri günü
              </span>
            )}
          </div>

          <GoalProgress
            label="Hedefler"
            completed={selectedGoals.filter((goal) => goal.completed).length}
            total={selectedGoals.length}
          />

          {list.actionError && (
            <p className="room-alert room-alert--error" role="alert">
              {list.actionError}
            </p>
          )}

          {list.status === 'error' && (
            <div className="state-panel" role="alert">
              <p>{list.loadError}</p>
              <button type="button" className="room-button" onClick={list.reload}>
                Tekrar dene
              </button>
            </div>
          )}

          {list.status === 'ready' && selectedGoals.length === 0 && (
            <p className="calendar-empty">Bu gün için hedef yok.</p>
          )}

          {selectedGoals.length > 0 && (
            <ul className="goal-list-plain">
              {selectedGoals.map((goal) => (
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
          )}

          <form className="goal-create-form" onSubmit={handleAdd}>
            <label htmlFor="calendar-goal" className="visually-hidden">
              Bu güne hedef ekle
            </label>
            <input
              id="calendar-goal"
              type="text"
              placeholder="Bu güne hedef ekle"
              maxLength={GOAL_TITLE_MAX_LENGTH}
              value={title}
              disabled={list.status !== 'ready' || saving}
              onChange={(event) => setTitle(event.target.value)}
            />
            <button
              type="submit"
              className="room-button room-button--primary"
              disabled={list.status !== 'ready' || saving || !title.trim()}
            >
              {saving ? 'Ekleniyor…' : 'Ekle'}
            </button>
          </form>
        </Card>
      </div>
    </div>
  )
}

export default CalendarPage
