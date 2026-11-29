import { formatDuration } from '../../lib/dates'
import { STATS_INFO } from '../../lib/statsCopy'
import StatTile from './StatTile'
import './stats.css'

// Profil istatistikleri (Profilim ve ortak profil penceresi aynı tasarımı kullanır).
function ProfileStatsGrid({ summary }) {
  return (
    <div className="stat-grid stat-grid--profile">
      <StatTile icon="clock" label="Toplam çalışma" value={formatDuration(summary.totalSeconds)} />
      <StatTile icon="calendar" label="Çalışılan gün" value={summary.studyDays} info={STATS_INFO.studyDays} />
      <StatTile icon="flame" label="Mevcut seri" value={`${summary.currentStreak} gün`} tone="wood" info={STATS_INFO.streak} />
      <StatTile icon="star" label="En uzun seri" value={`${summary.longestStreak} gün`} tone="wood" />
      <StatTile icon="check" label="Tamamlanan hedef" value={summary.completedGoals} />
    </div>
  )
}

export default ProfileStatsGrid
