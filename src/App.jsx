import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import AuthLoading from './features/auth/AuthLoading'
import AuthPage from './features/auth/AuthPage'
import { getDisplayName } from './features/auth/authUser'
import useAuth from './features/auth/useAuth'
import ProfileDialog from './features/profile/ProfileDialog'
import { ProfileViewerContext } from './features/profile/profileViewer'
import useDirectMessages from './hooks/useDirectMessages'
import useGoals from './hooks/useGoals'
import usePresencePing from './hooks/usePresencePing'
import useProfile from './hooks/useProfile'
import useStudyRoom from './hooks/useStudyRoom'
import { clearAvatarUrls } from './lib/avatarUrls'
import { clearChatImageUrls } from './lib/chatImageUrls'
import { clearPresence } from './lib/friendsApi'
import { NAV_ITEMS } from './lib/navigation'
import { clearProfileCache } from './lib/profileCache'
import CalendarPage from './pages/CalendarPage'
import FriendsPage from './pages/FriendsPage'
import GoalsPage from './pages/GoalsPage'
import HomePage from './pages/HomePage'
import ProgressPage from './pages/ProgressPage'
import MessagesPage from './pages/MessagesPage'
import PlaceholderPage from './pages/PlaceholderPage'
import ProfilePage from './pages/ProfilePage'
import RoomsPage from './pages/RoomsPage'
import './App.css'

// Hesaptan çıkarken çevrim içi bilgisini temizleme isteği en fazla bu kadar beklenir.
const SIGN_OUT_PRESENCE_TIMEOUT_MS = 2000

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
  const [friendSearch, setFriendSearch] = useState('')
  const [dmUserId, setDmUserId] = useState(null)
  const [viewedUserId, setViewedUserId] = useState(null)
  const goalsState = useGoals(user.id)
  const profileState = useProfile(user.id)
  const storedProfile = profileState.profile
  // Lobi durumu, canlı bağlantı ve bağlantı sinyali uygulama genelinde tutulur;
  // kullanıcı ana sayfaya geçse de lobideki varlığı devam eder.
  const studyRoom = useStudyRoom()
  // Lobi dışındayken yaklaşık "Çevrim içi" bilgisi için hafif sinyal (lobideyken lobi heartbeat'i yeterli).
  usePresencePing({ enabled: studyRoom.loadStatus === 'ready' && !studyRoom.room })
  // Özel mesaj bildirimleri: kullanıcı başına tek kanal + okunmamış sayısı (uygulama genelinde bir kez).
  const dm = useDirectMessages(user.id)
  const mainRef = useRef(null)

  // Çıkışta veya kullanıcı değişince (kabuk kapanınca) paylaşılan önbellekler temizlenir.
  // Kanal, zamanlayıcı ve dinleyiciler ilgili hook'ların temizleme fonksiyonlarında kapatılır.
  useEffect(
    () => () => {
      clearProfileCache()
      clearAvatarUrls()
      clearChatImageUrls()
    },
    [],
  )
  // Profil tablosu henüz yüklenmediyse veya erişilemiyorsa Auth bilgileri kullanılır.
  const profile = {
    id: user.id,
    displayName: storedProfile?.displayName ?? getDisplayName(user),
    username: storedProfile?.username ?? null,
    avatarKey: storedProfile?.avatarKey ?? null,
    avatarPath: storedProfile?.avatarPath ?? null,
    email: user.email,
  }
  const activeItem = NAV_ITEMS.find((item) => item.id === activeView)

  const openProfile = useCallback((userId) => setViewedUserId(userId), [])
  const profileViewer = useMemo(() => ({ openProfile }), [openProfile])

  // Bilinçli çıkışta önce çalışma oturumu bitirilir ve lobiden ayrılınır, çevrim içi bilgisi
  // temizlenir (her ikisi zaman sınırlı); bunlar başarısız olsa bile hesaptan çıkış denenir.
  async function handleSignOut() {
    await studyRoom.leaveBeforeSignOut()
    try {
      await Promise.race([
        clearPresence(),
        new Promise((resolve) => setTimeout(resolve, SIGN_OUT_PRESENCE_TIMEOUT_MS)),
      ])
    } catch {
      // Ağ hatası çıkışı engellemez; durum en geç 5 dk içinde "Çevrim dışı" olur.
    }
    return onSignOut()
  }

  function navigate(view, options = {}) {
    setActiveView(view)
    setRoomSearch(options.roomSearch ?? '')
    setFriendSearch(options.friendSearch ?? '')
    setDmUserId(options.dmUserId ?? null)
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }

  const handledViews = ['home', 'rooms', 'friends', 'profile', 'messages', 'goals', 'progress', 'calendar']

  return (
    <ProfileViewerContext.Provider value={profileViewer}>
      <div className="app-shell">
        <Sidebar
          items={NAV_ITEMS}
          activeView={activeView}
          onNavigate={navigate}
          badges={{ messages: dm.unreadTotal }}
        />

        <div className="app-main">
          <Header
            profile={profile}
            onNavigate={navigate}
            onSignOut={handleSignOut}
            onEditProfile={() => navigate('profile')}
          />

          <main className="app-content" ref={mainRef} tabIndex={-1}>
            {/* Görünüm değişince hafif belirme animasyonu (hareket azaltma tercihine uyar). */}
            <div key={activeView} className="page-enter">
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
            {activeView === 'friends' && (
              <FriendsPage
                key={friendSearch}
                studyRoom={studyRoom}
                onNavigate={navigate}
                initialSearch={friendSearch}
              />
            )}
            {activeView === 'profile' && <ProfilePage userId={user.id} profileState={profileState} />}
            {activeView === 'messages' && (
              <MessagesPage
                key={dmUserId ?? 'list'}
                currentUserId={user.id}
                dm={dm}
                studyRoom={studyRoom}
                onNavigate={navigate}
                initialUserId={dmUserId}
              />
            )}
            {/* Hedefler ve Takvim, Bugünkü Odak ile aynı goals kayıtlarını kullanır; değişiklikten sonra
                kabuktaki bugünkü hedefler sessizce yenilenir. */}
            {activeView === 'goals' && <GoalsPage userId={user.id} onGoalsChanged={goalsState.refresh} />}
            {activeView === 'progress' && <ProgressPage studyRoom={studyRoom} />}
            {activeView === 'calendar' && <CalendarPage userId={user.id} onGoalsChanged={goalsState.refresh} />}
            {!handledViews.includes(activeView) && <PlaceholderPage item={activeItem} onNavigate={navigate} />}
            </div>
          </main>
        </div>
      </div>

      {viewedUserId && (
        <ProfileDialog
          key={viewedUserId}
          userId={viewedUserId}
          currentUserId={user.id}
          studyRoom={studyRoom}
          onClose={() => setViewedUserId(null)}
          onEditProfile={() => navigate('profile')}
          onNavigate={navigate}
        />
      )}
    </ProfileViewerContext.Provider>
  )
}

export default App
