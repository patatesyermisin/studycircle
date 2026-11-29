import { addDays } from './dates'

// Sunucunun döndürdüğü son 30 günden grafik serileri üretir (ek sorgu yok).
function secondsByDate(stats) {
  return new Map((stats?.days ?? []).map((day) => [day.date, Number(day.seconds)]))
}

// Bu hafta: pazartesiden pazara (gelecek günler 0).
export function currentWeekDays(stats) {
  if (!stats) return []
  const map = secondsByDate(stats)
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(stats.weekStart, index)
    return { date, seconds: map.get(date) ?? 0 }
  })
}

// Son n gün (bugün dahil, en fazla 30).
export function lastDays(stats, count) {
  if (!stats) return []
  const map = secondsByDate(stats)
  return Array.from({ length: count }, (_, index) => {
    const date = addDays(stats.today, index - count + 1)
    return { date, seconds: map.get(date) ?? 0 }
  })
}

export function goalTotals(goalDays) {
  return goalDays.reduce(
    (sum, day) => ({ total: sum.total + day.total, completed: sum.completed + day.completed }),
    { total: 0, completed: 0 },
  )
}
