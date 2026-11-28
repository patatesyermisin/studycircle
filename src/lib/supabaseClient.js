import { createClient } from '@supabase/supabase-js'

// Bağlantı bilgileri .env.local dosyasından okunur (bkz. .env.example).
// Bilgiler eksik veya geçersizse istemci oluşturulmaz ve `supabase` null olur;
// uygulama demo verilerle çalışmaya devam eder.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

function isValidUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function createSupabaseClient() {
  if (!supabaseUrl || !supabasePublishableKey) {
    console.warn(
      'Supabase bağlantı bilgileri eksik. .env.local dosyasını kontrol edin. Uygulama demo verilerle çalışıyor.',
    )
    return null
  }

  if (!isValidUrl(supabaseUrl)) {
    console.warn('VITE_SUPABASE_URL geçerli bir adres değil. Uygulama demo verilerle çalışıyor.')
    return null
  }

  try {
    return createClient(supabaseUrl, supabasePublishableKey)
  } catch (error) {
    console.warn('Supabase istemcisi oluşturulamadı. Uygulama demo verilerle çalışıyor.', error)
    return null
  }
}

export const supabase = createSupabaseClient()

export const isSupabaseConfigured = supabase !== null
