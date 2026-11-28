import { useRef } from 'react'
import FeaturedRoomCard from '../features/home/FeaturedRoomCard'
import FriendsSummaryCard from '../features/home/FriendsSummaryCard'
import HeroCard from '../features/home/HeroCard'
import QuickActions from '../features/home/QuickActions'
import StreakCard from '../features/home/StreakCard'
import TodayFocusCard from '../features/home/TodayFocusCard'
import WeeklyProgressCard from '../features/home/WeeklyProgressCard'
import { getFeaturedRoom, getFriends, getStreak, getWeeklyStudy } from '../lib/demoData'
import { getGreeting } from '../lib/format'
import './HomePage.css'

function HomePage({ displayName, goals, onAddGoal, onToggleGoal, onNavigate }) {
  const goalInputRef = useRef(null)
  const featuredRoom = getFeaturedRoom()

  return (
    <div className="home">
      <section className="home-greeting" aria-labelledby="home-title">
        <h1 id="home-title" className="home-title">
          {getGreeting()} {displayName}
        </h1>
        <p className="home-subtitle">Bugün de hedeflerine bir adım daha yaklaşalım.</p>
      </section>

      <HeroCard className="home-hero" />

      <TodayFocusCard
        className="home-focus"
        goals={goals}
        onAddGoal={onAddGoal}
        onToggleGoal={onToggleGoal}
        inputRef={goalInputRef}
      />

      <FeaturedRoomCard
        className="home-room"
        room={featuredRoom}
        onJoin={() => onNavigate('rooms')}
      />

      <QuickActions
        className="home-actions"
        onJoinRoom={() => onNavigate('rooms')}
        onSetGoal={() => goalInputRef.current?.focus()}
        onShowPlan={() => onNavigate('calendar')}
      />

      <WeeklyProgressCard className="home-progress" days={getWeeklyStudy()} />

      <StreakCard className="home-streak" days={getStreak().days} />

      <FriendsSummaryCard
        className="home-friends"
        friends={getFriends()}
        onShowAll={() => onNavigate('friends')}
      />

      <p className="home-demo-note">
        Arkadaşlar, oda bilgileri ve istatistikler örnek verilerdir. Hedeflerin yalnızca bu
        oturumda tutulur; sayfa yenilenince silinir.
      </p>
    </div>
  )
}

export default HomePage
