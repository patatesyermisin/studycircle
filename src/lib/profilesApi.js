import { supabase } from './supabaseClient'

// profiles tablosuna erişim. Profil, hesap oluşturulduğunda veritabanı trigger'ı ile açılır.
export async function fetchProfile(userId) {
  if (!supabase) return { data: null, error: { code: 'not_configured' } }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, display_name')
    .eq('id', userId)
    .maybeSingle()

  if (error || !data) return { data: null, error }

  return {
    data: { id: data.id, username: data.username, displayName: data.display_name },
    error: null,
  }
}
