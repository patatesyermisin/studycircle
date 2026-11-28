import { useState } from 'react'
import Icon from './Icon'
import ProfileMenu from './ProfileMenu'
import './Header.css'

function Header({ profile, onNavigate, onSignOut, onEditProfile }) {
  const [query, setQuery] = useState('')
  const trimmedQuery = query.trim()

  // Arama, ilgili sayfada gerçek veritabanında yapılır: lobiler Çalışma Odaları'nda,
  // kullanıcılar (kullanıcı adıyla) Arkadaşlar sayfasında.
  const results = trimmedQuery
    ? [
        {
          id: 'search-rooms',
          label: `“${trimmedQuery}” için lobi ara`,
          type: 'Çalışma odaları',
          view: 'rooms',
          options: { roomSearch: trimmedQuery },
        },
        {
          id: 'search-users',
          label: `“${trimmedQuery}” kullanıcı adıyla ara`,
          type: 'Arkadaşlar',
          view: 'friends',
          options: { friendSearch: trimmedQuery },
        },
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

        {trimmedQuery && (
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
        <ProfileMenu profile={profile} onSignOut={onSignOut} onEditProfile={onEditProfile} />
      </div>
    </header>
  )
}

export default Header
