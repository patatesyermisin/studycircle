import Avatar from '../../components/Avatar'
import { formatMinutes } from '../../lib/format'
import { STUDY_STATUS_LABELS, formatClock } from '../../lib/studyTime'

const AVATAR_TONES = ['sage', 'primary', 'wood']

function toneFor(userId) {
  let sum = 0
  for (const char of userId) sum += char.charCodeAt(0)
  return AVATAR_TONES[sum % AVATAR_TONES.length]
}

function ParticipantCard({ member, isMe, isOwner, displayStatus, currentSeconds, todaySeconds }) {
  const showTimer = displayStatus === 'focus' || displayStatus === 'break'

  return (
    <li className={`participant-card${isMe ? ' participant-card--me' : ''}`}>
      <Avatar name={member.displayName} tone={toneFor(member.userId)} size={52} />
      <div className="participant-info">
        <p className="participant-name">
          {member.displayName}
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
