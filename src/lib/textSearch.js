// Türkçe karakterlere ve büyük/küçük harfe duyarsız arama.
// Sunucudaki karşılığı: private.normalize_search (supabase/migrations/20261201100000_catalogs_and_topic_tags.sql).
const CHAR_MAP = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }

export function normalizeSearch(text) {
  return String(text ?? '')
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (char) => CHAR_MAP[char])
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

// Seçeneğin arama terimlerini (ad + alternatif adlar) bir kez normalleştirir.
export function buildSearchTerms(label, keywords = []) {
  return [label, ...keywords].map(normalizeSearch).filter(Boolean)
}

// 0 tam eşleşme, 1 baştan eşleşme, 2 kelime başı, 3 içerir; eşleşmezse -1.
export function scoreTerms(terms, query) {
  let best = -1
  for (const term of terms) {
    let score = -1
    if (term === query) score = 0
    else if (term.startsWith(query)) score = 1
    else if (term.split(' ').some((word) => word.startsWith(query))) score = 2
    else if (query.length >= 2 && term.includes(query)) score = 3
    if (score !== -1 && (best === -1 || score < best)) best = score
  }
  return best
}
