import { useRef, useState } from 'react'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import useGoals from './hooks/useGoals'
import { getCurrentUser, getFriends, getRooms } from './lib/demoData'
import { NAV_ITEMS } from './lib/navigation'
import HomePage from './pages/HomePage'
import PlaceholderPage from './pages/PlaceholderPage'
import './App.css'

// Yönlendirme şimdilik React state ile yapılır; router kütüphanesi seçilmedi.
function App() {
  const [activeView, setActiveView] = useState('home')
  const { goals, addGoal, toggleGoal } = useGoals()
  const mainRef = useRef(null)
  const user = getCurrentUser()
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
        <Header user={user} rooms={getRooms()} friends={getFriends()} onNavigate={navigate} />

        <main className="app-content" ref={mainRef} tabIndex={-1}>
          {activeView === 'home' ? (
            <HomePage
              user={user}
              goals={goals}
              onAddGoal={addGoal}
              onToggleGoal={toggleGoal}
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
