import { useState } from 'react'
import Avatar from './Avatar'
import Icon from './Icon'
import './Header.css'

function matches(text, query) {
  return text.toLocaleLowerCase('tr').includes(query)
}

function Header({ user, rooms, friends, onNavigate }) {
  const [query, setQuery] = useState('')
  const normalizedQuery = query.trim().toLocaleLowerCase('tr')

  const results = normalizedQuery
    ? [
        ...rooms
          .filter((room) => matches(room.name, normalizedQuery))
          .map((room) => ({ id: room.id, label: room.name, type: 'Çalışma odası', view: 'rooms' })),
        ...friends
          .filter((friend) => matches(friend.user.displayName, normalizedQuery))
          .map((friend) => ({ id: friend.userId, label: friend.user.displayName, type: 'Arkadaş', view: 'friends' })),
      ]
    : []

  function handleSelect(view) {
    setQuery('')
    onNavigate(view)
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
            {results.length > 0 ? (
              <ul>
                {results.map((result) => (
                  <li key={result.id}>
                    <button type="button" onClick={() => handleSelect(result.view)}>
                      <span className="header-search-label">{result.label}</span>
                      <span className="header-search-type">{result.type}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="header-search-empty">Sonuç bulunamadı.</p>
            )}
            <p className="header-search-note">Yalnızca demo verilerde arar.</p>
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
        <div className="header-profile">
          <Avatar name={user.displayName} tone={user.avatarTone} size={42} />
          <span className="header-profile-name">{user.displayName}</span>
        </div>
      </div>
    </header>
  )
}

export default Header
