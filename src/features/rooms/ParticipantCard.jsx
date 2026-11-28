import UserAvatar from '../../components/UserAvatar'
import { formatMinutes } from '../../lib/format'
import { STUDY_STATUS_LABELS, formatClock } from '../../lib/studyTime'
import { useProfileViewer } from '../profile/profileViewer'

function ParticipantCard({ member, isMe, isOwner, displayStatus, currentSeconds, todaySeconds }) {
  const showTimer = displayStatus === 'focus' || displayStatus === 'break'
  const { openProfile } = useProfileViewer()

  return (
    <li className={`participant-card${isMe ? ' participant-card--me' : ''}`}>
      {/* Avatar ve fotoğraf profil önbelleğinden gelir; lobi RPC'si değişmedi. */}
      <UserAvatar userId={member.userId} name={member.displayName} size={52} lookup />
      <div className="participant-info">
        <p className="participant-name">
          <button type="button" className="participant-name-button" onClick={() => openProfile(member.userId)}>
            {member.displayName}
            <span className="visually-hidden">: profili aç</span>
          </button>
          {isMe && <span className="participant-tag">Sen</span>}
          {isOwner && <span className="participant-tag participant-tag--owner">Kurucu</span>}
        </p>
        <p className="participant-username">@{member.username}</p>
        <p className="participant-status">
          <span className={`status-pill status-pill--${displayStatus}`}>{STUDY_STATUS_LABELS[displayStatus]}</span>
          {showTimer && <span className="participant-timer">{formatClock(currentSeconds)}</span>}
        </p>
        <p className="participant-today">Bugün: {formatMinutes(Math.floor(todaySeconds / 60))}</p>
      </div>
    </li>
  )
}

export default ParticipantCard
