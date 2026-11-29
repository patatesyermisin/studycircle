// Yerel takvim günleri 'YYYY-MM-DD' anahtarlarıyla tutulur (goals.goal_date ve istatistiklerle aynı).
import { toLocalDateKey } from './format'

export function parseDateKey(key) {
  const [year, month, day] = String(key).split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function addDays(key, amount) {
  const date = parseDateKey(key)
  date.setDate(date.getDate() + amount)
  return toLocalDateKey(date)
}

export const todayKey = () => toLocalDateKey()

export const WEEKDAY_SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

// Pazartesi = 0 … Pazar = 6
export const weekdayIndex = (key) => (parseDateKey(key).getDay() + 6) % 7

export function formatDateLong(key) {
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' }).format(parseDateKey(key))
}

export function formatDateShort(key) {
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' }).format(parseDateKey(key))
}

export function formatMonthTitle(year, monthIndex) {
  return new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' }).format(new Date(year, monthIndex, 1))
}

export function formatTime(iso) {
  return new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

// Ayın takvim ızgarası: pazartesiyle başlayan haftalar; ay dışındaki günler inMonth=false.
export function monthGrid(year, monthIndex) {
  const first = toLocalDateKey(new Date(year, monthIndex, 1))
  const start = addDays(first, -weekdayIndex(first))
  const lastDay = new Date(year, monthIndex + 1, 0).getDate()
  const cells = Math.ceil((weekdayIndex(first) + lastDay) / 7) * 7
  return Array.from({ length: cells }, (_, index) => {
    const key = addDays(start, index)
    return { key, day: parseDateKey(key).getDate(), inMonth: parseDateKey(key).getMonth() === monthIndex }
  })
}

// Saniye → "1 sa 25 dk" / "45 dk" / "0 dk"
export function formatDuration(seconds) {
  const minutes = Math.floor(Math.max(0, seconds) / 60)
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} dk`
  if (rest === 0) return `${hours} sa`
  return `${hours} sa ${rest} dk`
}
