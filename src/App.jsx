import { useRef, useState } from 'react'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import AuthLoading from './features/auth/AuthLoading'
import AuthPage from './features/auth/AuthPage'
import { getDisplayName } from './features/auth/authUser'
import useAuth from './features/auth/useAuth'
import useGoals from './hooks/useGoals'
import useProfile from './hooks/useProfile'
import useStudyRoom from './hooks/useStudyRoom'
import { getFriends } from './lib/demoData'
import { NAV_ITEMS } from './lib/navigation'
import HomePage from './pages/HomePage'
import PlaceholderPage from './pages/PlaceholderPage'
import RoomsPage from './pages/RoomsPage'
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
  const [roomSearch, setRoomSearch] = useState('')
  const goalsState = useGoals(user.id)
  const storedProfile = useProfile(user.id)
  // Lobi durumu, canlı bağlantı ve bağlantı sinyali uygulama genelinde tutulur;
  // kullanıcı ana sayfaya geçse de lobideki varlığı devam eder.
  const studyRoom = useStudyRoom()
  const mainRef = useRef(null)
  // Profil tablosu henüz yüklenmediyse veya erişilemiyorsa Auth bilgileri kullanılır.
  const profile = {
    displayName: storedProfile?.displayName ?? getDisplayName(user),
    username: storedProfile?.username ?? null,
    email: user.email,
  }
  const activeItem = NAV_ITEMS.find((item) => item.id === activeView)

  // Bilinçli çıkışta önce çalışma oturumu bitirilir ve lobiden ayrılınır (zaman sınırlı);
  // ayrılma başarısız olsa bile hesaptan çıkış denenir.
  async function handleSignOut() {
    await studyRoom.leaveBeforeSignOut()
    return onSignOut()
  }

  function navigate(view, options = {}) {
    setActiveView(view)
    setRoomSearch(options.roomSearch ?? '')
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }

  return (
    <div className="app-shell">
      <Sidebar items={NAV_ITEMS} activeView={activeView} onNavigate={navigate} />

      <div className="app-main">
        <Header profile={profile} friends={getFriends()} onNavigate={navigate} onSignOut={handleSignOut} />

        <main className="app-content" ref={mainRef} tabIndex={-1}>
          {activeView === 'home' && (
            <HomePage
              displayName={profile.displayName}
              goalsState={goalsState}
              studyRoom={studyRoom}
              onNavigate={navigate}
            />
          )}
          {activeView === 'rooms' && (
            <RoomsPage key={roomSearch} userId={user.id} studyRoom={studyRoom} initialSearch={roomSearch} />
          )}
          {activeView !== 'home' && activeView !== 'rooms' && (
            <PlaceholderPage item={activeItem} onNavigate={navigate} />
          )}
        </main>
      </div>
    </div>
  )
}

export default App
