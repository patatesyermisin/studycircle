import { useState } from 'react'
import Card from '../../components/Card'
import useNow from '../../hooks/useNow'
import { getLanguageName } from '../../lib/profileOptions'
import { getMemberTiming, isMemberOnline, secondsBetween, startOfLocalDay } from '../../lib/studyTime'
import InviteCodePanel from './InviteCodePanel'
import ParticipantCard from './ParticipantCard'
import RoomChat from './RoomChat'
import RoomOwner from './RoomOwner'
import RoomTopic from './RoomTopic'
import StudyControls from './StudyControls'
import './RoomView.css'

function RoomView({ userId, studyRoom }) {
  const { room, members, myState, clockOffset, liveStatus, busy } = studyRoom
  const [chatOpen, setChatOpen] = useState(true)
  const now = useNow(1000)
  const serverNowMs = now + clockOffset
  const dayStartMs = startOfLocalDay(now) + clockOffset

  const me = members.find((member) => member.userId === userId)
  const mySinceMs = myState.statusSince ? Date.parse(myState.statusSince) : null
  const myCurrentSeconds = mySinceMs === null ? 0 : secondsBetween(mySinceMs, serverNowMs)
  const myTiming = me
    ? getMemberTiming(
        { ...me, status: myState.status, statusSince: myState.statusSince },
        { nowMs: serverNowMs, dayStartMs, isOnline: true },
      )
    : { todaySeconds: 0 }

  // Ben önce, sonra kurucu, sonra katılma sırası.
  const sortedMembers = [...members].sort((a, b) => {
    if (a.userId === userId) return -1
    if (b.userId === userId) return 1
    if (a.userId === room.createdBy) return -1
    if (b.userId === room.createdBy) return 1
    return Date.parse(a.joinedAt) - Date.parse(b.joinedAt)
  })

  async function handleLeave() {
    if (myState.status !== 'idle') {
      const confirmed = window.confirm('Lobiden ayrılırsan çalışma oturumun bitecek. Devam etmek istiyor musun?')
      if (!confirmed) return
    }
    await studyRoom.leaveRoom()
  }

  return (
    <div className="room-view">
      <Card className="room-view-header" aria-labelledby="room-view-title">
        <div className="room-view-heading">
          <p className="room-view-kicker">
            {room.visibility === 'private' ? 'Davetli lobi' : 'Herkese açık lobi'} · {room.topic}
          </p>
          {room.topicTags?.length > 0 && <RoomTopic topic="" topicTags={room.topicTags} />}
          <h1 id="room-view-title" className="room-view-title">
            {room.name}
          </h1>
          {room.description && <p className="room-view-description">{room.description}</p>}
          <p className="room-view-meta">
            <span>
              {members.length}/{room.capacity} kişi
            </span>
            <span aria-hidden="true">·</span>
            <span>Dil: {getLanguageName(room.language)}</span>
            <span aria-hidden="true">·</span>
            <RoomOwner ownerId={room.createdBy} ownerName={room.ownerDisplayName} username={room.ownerUsername} />
          </p>
          <p className={`room-live room-live--${liveStatus}`} role="status">
            <span className="room-live-dot" aria-hidden="true" />
            {liveStatus === 'live' && 'Canlı bağlantı açık'}
            {liveStatus === 'connecting' && 'Canlı bağlantı kuruluyor…'}
            {liveStatus === 'offline' && 'Anlık güncelleme bağlantısı kurulamadı; bilgiler 30 saniyede bir yenileniyor.'}
          </p>
        </div>
        <div className="room-view-actions">
          <button
            type="button"
            className="room-button"
            aria-expanded={chatOpen}
            aria-controls="room-chat-panel"
            onClick={() => setChatOpen((open) => !open)}
          >
            {chatOpen ? 'Sohbeti gizle' : 'Sohbeti aç'}
          </button>
          <button type="button" className="room-button room-button--danger" disabled={busy} onClick={handleLeave}>
            Lobiden ayrıl
          </button>
        </div>
      </Card>

      {studyRoom.notice && (
        <div className="room-alert room-alert--info" role="status">
          <p>{studyRoom.notice}</p>
          <button type="button" className="room-link-button" onClick={studyRoom.dismissNotice}>
            Kapat
          </button>
        </div>
      )}

      {studyRoom.actionError && (
        <p className="room-alert room-alert--error" role="alert">
          {studyRoom.actionError}
        </p>
      )}

      <div className={`room-view-grid${chatOpen ? ' room-view-grid--chat' : ''}`}>
        <div className="room-view-side">
          <StudyControls
            status={myState.status}
            currentSeconds={myCurrentSeconds}
            todaySeconds={myTiming.todaySeconds}
            busy={busy}
            onStartFocus={studyRoom.startFocus}
            onStartBreak={studyRoom.startBreak}
            onEndSession={studyRoom.endSession}
          />
          {room.visibility === 'private' && <InviteCodePanel roomId={room.id} />}
        </div>

        <Card className="participants" aria-labelledby="participants-title">
          <h2 id="participants-title" className="card-title">
            Katılımcılar ({members.length})
          </h2>
          {members.length === 0 ? (
            <p className="room-list-status">Katılımcılar yükleniyor…</p>
          ) : (
            <ul className="participant-grid">
              {sortedMembers.map((member) => {
                const isMe = member.userId === userId
                // Kendi durumum her zaman çevrim içi; diğerleri sunucudaki son bağlantı sinyaline göre.
                // Bağlantısı kopmuş katılımcının sayacı son sinyal anında durdurulur (yalnızca görüntü).
                // Bağlantı yoksa, oturumu zaman aşımıyla kapanmış (idle) olsa bile "Bağlantı yok" öncelikli gösterilir.
                const isOnline = isMe || isMemberOnline(member, serverNowMs)
                const source = isMe ? { ...member, status: myState.status, statusSince: myState.statusSince } : member
                const timing = getMemberTiming(source, { nowMs: serverNowMs, dayStartMs, isOnline })
                const displayStatus = isOnline ? source.status : 'offline'
                return (
                  <ParticipantCard
                    key={member.userId}
                    member={member}
                    isMe={isMe}
                    isOwner={member.userId === room.createdBy}
                    displayStatus={displayStatus}
                    currentSeconds={timing.currentSeconds}
                    todaySeconds={timing.todaySeconds}
                  />
                )
              })}
            </ul>
          )}
        </Card>

        {/* Panel kapalıyken de bağlı kalır: yeni mesaj sinyali yalnızca işaretlenir, sorgu yapılmaz. */}
        <div id="room-chat-panel" className="room-view-chat" hidden={!chatOpen}>
          <RoomChat
            key={room.id}
            roomId={room.id}
            userId={userId}
            subscribeChat={studyRoom.subscribeChat}
            isOpen={chatOpen}
            onClose={() => setChatOpen(false)}
          />
        </div>
      </div>
    </div>
  )
}

export default RoomView
