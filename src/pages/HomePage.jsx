import { useRef } from 'react'
import FeaturedRoomCard from '../features/home/FeaturedRoomCard'
import FriendsSummaryCard from '../features/home/FriendsSummaryCard'
import HeroCard from '../features/home/HeroCard'
import QuickActions from '../features/home/QuickActions'
import StreakCard from '../features/home/StreakCard'
import TodayFocusCard from '../features/home/TodayFocusCard'
import WeeklyProgressCard from '../features/home/WeeklyProgressCard'
import usePublicRooms from '../hooks/usePublicRooms'
import useStudyStats from '../hooks/useStudyStats'
import { getGreeting } from '../lib/format'
import { currentWeekDays } from '../lib/statsView'
import './HomePage.css'

// Ana sayfa: tüm değerler gerçek verilerdir (hedefler, lobiler, arkadaşlar, çalışma istatistikleri).
// İstatistikler tek RPC ile gelir; lobi/oturum durumu değişince yenilenir.
function HomePage({ displayName, goalsState, studyRoom, onNavigate }) {
  const goalInputRef = useRef(null)
  const publicRooms = usePublicRooms('')
  const statsKey = `${studyRoom.room?.id ?? ''}:${studyRoom.myState?.status ?? ''}`
  const { stats, status: statsStatus, reload: reloadStats } = useStudyStats(statsKey)
  const goalsDone = goalsState.goals.filter((goal) => goal.completed).length

  async function handleJoinFeatured(roomId) {
    await studyRoom.joinPublicRoom(roomId)
    // Başarılıysa lobi ekranı, değilse lobi listesi ve hata mesajı açılır.
    onNavigate('rooms')
  }

  return (
    <div className="home">
      <section className="home-greeting" aria-labelledby="home-title">
        <h1 id="home-title" className="home-title">
          {getGreeting()}, {displayName}
        </h1>
      </section>

      <HeroCard
        className="home-hero"
        todaySeconds={statsStatus === 'ready' ? stats.todaySeconds : null}
        goalsDone={goalsDone}
        goalsTotal={goalsState.goals.length}
        inRoom={Boolean(studyRoom.room) && studyRoom.myState?.status === 'focus'}
      />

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
        onOpenGoals={() => onNavigate('goals')}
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

      <WeeklyProgressCard
        className="home-progress"
        days={currentWeekDays(stats)}
        todayKey={stats?.today}
        status={statsStatus}
        onRetry={reloadStats}
        onOpenProgress={() => onNavigate('progress')}
      />

      <StreakCard className="home-streak" stats={stats} status={statsStatus} onRetry={reloadStats} />

      <FriendsSummaryCard className="home-friends" onShowAll={() => onNavigate('friends')} />
    </div>
  )
}

export default HomePage
