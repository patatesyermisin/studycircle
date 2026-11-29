// Çalışma Odaları global arama filtreleri. Anahtarlar search_public_rooms (p_filters) ile aynıdır:
// supabase/migrations/20261130100100_global_lobby_search.sql
export const EMPTY_FILTERS = {
  language: '',
  country: '',
  university: '',
  company: '',
  role: '',
  education_level: '',
  education_stage: '',
  // Hazır konu etiketi (lobinin etiketlerinden biriyle eşleşir).
  topic_tag: '',
  min_free: '',
}

// Boş değerler sunucuya gönderilmez.
export function toServerFilters(filters) {
  return Object.fromEntries(
    Object.entries(filters)
      .map(([key, value]) => [key, String(value).trim()])
      .filter(([, value]) => value !== ''),
  )
}

export function countActiveFilters(filters) {
  return Object.keys(toServerFilters(filters)).length
}
