import { useRef, useState } from 'react'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import AuthLoading from './features/auth/AuthLoading'
import AuthPage from './features/auth/AuthPage'
import { getDisplayName } from './features/auth/authUser'
import useAuth from './features/auth/useAuth'
import useGoals from './hooks/useGoals'
import useProfile from './hooks/useProfile'
import { getFriends, getRooms } from './lib/demoData'
import { NAV_ITEMS } from './lib/navigation'
import HomePage from './pages/HomePage'
import PlaceholderPage from './pages/PlaceholderPage'
import './App.css'

function App() {
  const { status, user, signOut } = useAuth()

  if (status === 'loading') return <AuthLoading />
  if (status !== 'signedIn') return <AuthPage />

  // key: kullanıcı değiştiğinde önceki kullanıcının hedefleri, arama ve açık bölüm gibi tüm state sıfırlanır.
  return <AppShell key={user.id} user={user} onSignOut={signOut} />
}

// Yönlendirme şimdilik React state ile yapılır; router kütüphanesi seçilmedi.
function AppShell({ user, onSignOut }) {
  const [activeView, setActiveView] = useState('home')
  const goalsState = useGoals(user.id)
  const storedProfile = useProfile(user.id)
  const mainRef = useRef(null)
  // Profil tablosu henüz yüklenmediyse veya erişilemiyorsa Auth bilgileri kullanılır.
  const profile = {
    displayName: storedProfile?.displayName ?? getDisplayName(user),
    username: storedProfile?.username ?? null,
    email: user.email,
  }
  const activeItem = NAV_ITEMS.find((item) => item.id === activeView)

  function navigate(view) {
    setActiveView(view)
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className="app-shell">
      <Sidebar items={NAV_ITEMS} activeView={activeView} onNavigate={navigate} />

      <div className="app-main">
        <Header
          profile={profile}
          rooms={getRooms()}
          friends={getFriends()}
          onNavigate={navigate}
          onSignOut={onSignOut}
        />

        <main className="app-content" ref={mainRef} tabIndex={-1}>
          {activeView === 'home' ? (
            <HomePage
              displayName={profile.displayName}
              goalsState={goalsState}
              onNavigate={navigate}
            />
          ) : (
            <PlaceholderPage item={activeItem} onNavigate={navigate} />
          )}
        </main>
      </div>
    </div>
  )
}

export default App
