import Icon from '../../components/Icon'

// Lobi daveti kartı. Yalnızca sunucunun ürettiği 'room_invite' mesajları için çizilir; kullanıcının
// yazdığı metin hiçbir zaman davet kartı olarak yorumlanmaz. Lobi bilgisi sunucudan güncel gelir.
// Katılma mevcut join_public_room ile yapılır (kapasite, gizlilik ve tek aktif lobi kuralları sunucuda).
function RoomInviteCard({ room, isMine, studyRoom, onJoin, onOpenRooms }) {
  if (!room) {
    return <p className="dm-invite dm-invite--closed">Bu lobi artık bulunmuyor.</p>
  }

  const isMyRoom = studyRoom.room?.id === room.id
  const isFull = room.memberCount >= room.capacity
  const inOtherRoom = Boolean(studyRoom.room) && !isMyRoom

  let action = null
  if (!room.isOpen) {
    action = <span className="dm-invite-note">Bu lobi kapanmış.</span>
  } else if (isMyRoom) {
    action = (
      <button type="button" className="room-button" onClick={onOpenRooms}>
        Lobiye dön
      </button>
    )
  } else if (!isMine) {
    action = (
      <>
        <button
          type="button"
          className="room-button room-button--primary"
          disabled={studyRoom.busy || isFull || inOtherRoom}
          onClick={() => onJoin(room.id)}
        >
          {isFull ? 'Dolu' : 'Katıl'}
        </button>
        {inOtherRoom && <span className="dm-invite-note">Katılmak için önce mevcut lobinden ayrılmalısın.</span>}
      </>
    )
  }

  return (
    <div className={`dm-invite${room.isOpen ? '' : ' dm-invite--closed'}`}>
      <p className="dm-invite-title">
        <Icon name="group" size={18} />
        {isMine ? 'Lobi daveti gönderdin' : 'Seni çalışma lobisine davet ediyor'}
      </p>
      <p className="dm-invite-room">{room.name}</p>
      <p className="dm-invite-meta">
        {room.topic} · {room.memberCount}/{room.capacity} kişi
      </p>
      {action && <div className="dm-invite-actions">{action}</div>}
    </div>
  )
}

export default RoomInviteCard
