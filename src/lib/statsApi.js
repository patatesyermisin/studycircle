import { supabase } from './supabaseClient'

// Gerçek çalışma istatistikleri. Tümü sunucuda study_intervals (yalnızca odak aralıkları) ve goals
// kayıtlarından tek istekte hesaplanır; gün sınırları tarayıcının saat dilimine göredir.
// Kaynak: supabase/migrations/20261202100000_study_stats.sql

export const STREAK_THRESHOLD_SECONDS = 600

export function getTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

async function rpc(name, params) {
  if (!supabase) return { data: null, error: { code: 'not_configured' } }
  const { data, error } = await supabase.rpc(name, params)
  return { data, error }
}

// Paylaşılan profil özeti (get_user_profile → stats ile aynı biçim).
export function toStudySummary(row) {
  if (!row) return null
  return {
    totalSeconds: Number(row.total_seconds ?? 0),
    studyDays: Number(row.study_days ?? 0),
    currentStreak: Number(row.current_streak ?? 0),
    longestStreak: Number(row.longest_streak ?? 0),
    completedGoals: Number(row.completed_goals ?? 0),
  }
}

function toStudyStats(row) {
  return {
    ...toStudySummary(row),
    today: row.today,
    weekStart: row.week_start,
    todaySeconds: Number(row.today_seconds ?? 0),
    weekSeconds: Number(row.week_seconds ?? 0),
    monthSeconds: Number(row.month_seconds ?? 0),
    streakThresholdSeconds: Number(row.streak_threshold_seconds ?? STREAK_THRESHOLD_SECONDS),
    // Son 30 gün (bugün dahil), sıfır günler dahil: [{ date: 'YYYY-MM-DD', seconds }]
    days: row.days ?? [],
    // Son 30 günün hedefleri: [{ date, total, completed }]
    goalDays: row.goal_days ?? [],
    totalGoals: Number(row.total_goals ?? 0),
    recentSessions: (row.recent_sessions ?? []).map((session) => ({
      id: session.id,
      startedAt: session.started_at,
      endedAt: session.ended_at,
      status: session.status,
      focusSeconds: session.focus_seconds,
      breakSeconds: session.break_seconds,
      roomName: session.room_name,
    })),
    statsVisibility: row.stats_visibility ?? 'only_me',
  }
}

export async function fetchMyStudyStats() {
  const { data, error } = await rpc('get_my_study_stats', { p_time_zone: getTimeZone() })
  if (error) return { data: null, error }
  return { data: toStudyStats(data), error: null }
}

// Takvim: verilen tarih aralığındaki günlük odak süreleri → { 'YYYY-MM-DD': saniye }
export async function fetchMyStudyDays(from, to) {
  const { data, error } = await rpc('get_my_study_days', { p_from: from, p_to: to, p_time_zone: getTimeZone() })
  if (error) return { data: null, error }
  return { data: Object.fromEntries((data ?? []).map((day) => [day.date, Number(day.seconds)])), error: null }
}

export async function setMyStatsVisibility(visibility) {
  return rpc('set_my_stats_visibility', { p_visibility: visibility })
}
