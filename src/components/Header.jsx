import { useState } from 'react'
import Icon from './Icon'
import ProfileMenu from './ProfileMenu'
import './Header.css'

function matches(text, query) {
  return text.toLocaleLowerCase('tr').includes(query)
}

function Header({ profile, friends, onNavigate, onSignOut }) {
  const [query, setQuery] = useState('')
  const trimmedQuery = query.trim()
  const normalizedQuery = trimmedQuery.toLocaleLowerCase('tr')

  // Lobiler gerçek veritabanında aranır (Çalışma Odaları sayfasında); arkadaşlar henüz demo.
  const results = normalizedQuery
    ? [
        {
          id: 'search-rooms',
          label: `“${trimmedQuery}” için lobi ara`,
          type: 'Çalışma odaları',
          view: 'rooms',
          options: { roomSearch: trimmedQuery },
        },
        ...friends
          .filter((friend) => matches(friend.user.displayName, normalizedQuery))
          .map((friend) => ({
            id: friend.userId,
            label: friend.user.displayName,
            type: 'Arkadaş (demo)',
            view: 'friends',
          })),
      ]
    : []

  function handleSelect(result) {
    setQuery('')
    onNavigate(result.view, result.options)
  }

  return (
    <header className="header">
      <div className="header-search" role="search">
        <label htmlFor="global-search" className="visually-hidden">
          Odalarda ve arkadaşlarda ara
        </label>
        <Icon name="search" className="header-search-icon" />
        <input
          id="global-search"
          type="search"
          placeholder="Odalar veya arkadaşlar ara..."
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === 'Escape' && setQuery('')}
        />

        {normalizedQuery && (
          <div className="header-search-results" aria-live="polite">
            <ul>
              {results.map((result) => (
                <li key={result.id}>
                  <button type="button" onClick={() => handleSelect(result)}>
                    <span className="header-search-label">{result.label}</span>
                    <span className="header-search-type">{result.type}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="header-icon-button"
          aria-label="Bildirimler (henüz kullanılamıyor)"
          title="Bildirimler henüz kullanılamıyor"
          disabled
        >
          <Icon name="bell" size={22} />
        </button>
        <ProfileMenu
          displayName={profile.displayName}
          username={profile.username}
          email={profile.email}
          onSignOut={onSignOut}
        />
      </div>
    </header>
  )
}

export default Header
