import { supabase } from './supabaseClient'

// goals tablosuna erişim. Yetkilendirmeyi veritabanındaki RLS politikaları yapar;
// user_id filtresi sorguyu netleştirir ve indeksi kullanır.
const GOAL_COLUMNS = 'id, title, is_completed, goal_date, created_at'

function toGoal(row) {
  return {
    id: row.id,
    title: row.title,
    completed: row.is_completed,
    goalDate: row.goal_date,
    createdAt: row.created_at,
  }
}

function notConfigured() {
  return { data: null, error: { code: 'not_configured' } }
}

export async function fetchGoalsForDate(userId, goalDate) {
  if (!supabase) return notConfigured()

  const { data, error } = await supabase
    .from('goals')
    .select(GOAL_COLUMNS)
    .eq('user_id', userId)
    .eq('goal_date', goalDate)
    .order('created_at', { ascending: true })

  return { data: data ? data.map(toGoal) : null, error }
}

export async function createGoal(userId, { title, goalDate }) {
  if (!supabase) return notConfigured()

  const { data, error } = await supabase
    .from('goals')
    .insert({ user_id: userId, title, goal_date: goalDate })
    .select(GOAL_COLUMNS)
    .single()

  return { data: data ? toGoal(data) : null, error }
}

export async function setGoalCompleted(goalId, completed) {
  if (!supabase) return notConfigured()

  // .single(): satır güncellenmediyse (bulunamadı veya yetki yok) hata döner;
  // böylece başarısız işlem başarılı gibi görünmez.
  const { data, error } = await supabase
    .from('goals')
    .update({ is_completed: completed })
    .eq('id', goalId)
    .select(GOAL_COLUMNS)
    .single()

  return { data: data ? toGoal(data) : null, error }
}

export async function deleteGoal(goalId) {
  if (!supabase) return notConfigured()

  const { data, error } = await supabase.from('goals').delete().eq('id', goalId).select('id')

  if (error) return { data: null, error }
  if (!data || data.length === 0) return { data: null, error: { code: 'not_found' } }
  return { data: data[0], error: null }
}
