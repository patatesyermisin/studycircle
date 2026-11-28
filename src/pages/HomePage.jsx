import { useRef } from 'react'
import FeaturedRoomCard from '../features/home/FeaturedRoomCard'
import FriendsSummaryCard from '../features/home/FriendsSummaryCard'
import HeroCard from '../features/home/HeroCard'
import QuickActions from '../features/home/QuickActions'
import StreakCard from '../features/home/StreakCard'
import TodayFocusCard from '../features/home/TodayFocusCard'
import WeeklyProgressCard from '../features/home/WeeklyProgressCard'
import usePublicRooms from '../hooks/usePublicRooms'
import { getFriends, getStreak, getWeeklyStudy } from '../lib/demoData'
import { getGreeting } from '../lib/format'
import './HomePage.css'

function HomePage({ displayName, goalsState, studyRoom, onNavigate }) {
  const goalInputRef = useRef(null)
  const publicRooms = usePublicRooms('')

  async function handleJoinFeatured(roomId) {
    await studyRoom.joinPublicRoom(roomId)
    // Başarılıysa lobi ekranı, değilse lobi listesi ve hata mesajı açılır.
    onNavigate('rooms')
  }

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
        goals={goalsState.goals}
        status={goalsState.status}
        loadError={goalsState.loadError}
        actionError={goalsState.actionError}
        pendingIds={goalsState.pendingIds}
        onAddGoal={goalsState.addGoal}
        onToggleGoal={goalsState.toggleGoal}
        onDeleteGoal={goalsState.removeGoal}
        onRetry={goalsState.reload}
        inputRef={goalInputRef}
      />

      <FeaturedRoomCard
        className="home-room"
        activeRoom={studyRoom.room}
        activeMemberCount={studyRoom.members.length}
        featuredRoom={publicRooms.rooms[0] ?? null}
        listStatus={publicRooms.status}
        busy={studyRoom.busy}
        onOpenRooms={() => onNavigate('rooms')}
        onJoin={handleJoinFeatured}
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
        Arkadaşlar kartı ile haftalık gelişim ve seri istatistikleri örnek verilerdir. Hedeflerin ve
        lobilerin gerçektir.
      </p>
    </div>
  )
}

export default HomePage
