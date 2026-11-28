import { useEffect, useState } from 'react'
import { SEARCH_MIN_LENGTH, searchUsers } from '../lib/friendsApi'
import { getSocialErrorMessage } from '../lib/socialErrors'

const DEBOUNCE_MS = 350

function normalize(query) {
  return query.trim().replace(/^@/, '').toLocaleLowerCase('tr')
}

// Kullanıcı adıyla arama: en az 2 karakter, 350 ms bekleme, en fazla 20 sonuç (sunucuda sınırlı).
// Bütün kullanıcılar istemciye yüklenmez. Eski bir isteğin sonucu yeni sonucu ezmez.
export default function useUserSearch(query, reloadToken = 0) {
  const normalized = normalize(query)
  const enabled = normalized.length >= SEARCH_MIN_LENGTH
  const [state, setState] = useState({ key: '', status: 'idle', results: [], error: '' })
  const key = `${normalized}#${reloadToken}`

  useEffect(() => {
    if (!enabled) return undefined
    let active = true

    const timer = setTimeout(async () => {
      const { data, error } = await searchUsers(normalized)
      if (!active) return
      if (error) {
        setState({ key, status: 'error', results: [], error: getSocialErrorMessage(error, 'Arama yapılamadı. Lütfen tekrar dene.') })
        return
      }
      setState({ key, status: 'ready', results: data, error: '' })
    }, DEBOUNCE_MS)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [enabled, normalized, key])

  if (!enabled) return { status: 'idle', results: [], error: '', tooShort: normalized.length > 0 }
  // Yeni sorgunun sonucu gelene kadar "aranıyor" gösterilir.
  if (state.key !== key) return { status: 'loading', results: [], error: '', tooShort: false }
  return { ...state, tooShort: false }
}
