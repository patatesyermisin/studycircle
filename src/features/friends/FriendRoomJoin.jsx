import '../rooms/rooms.css'
import './friends.css'

// Arkadaş herkese açık bir lobideyse: lobi adı, doluluk ve Katıl butonu.
// Katılma mevcut join_public_room ile yapılır; tek aktif lobi ve kapasite kuralları sunucudadır.
// Davetli lobiler için sunucu hiçbir bilgi döndürmez; bu bileşen de hiçbir şey göstermez.
function FriendRoomJoin({ room, studyRoom, onJoin, onOpenRooms }) {
  if (!room) return null

  const isMyRoom = studyRoom.room?.id === room.id
  const inOtherRoom = Boolean(studyRoom.room) && !isMyRoom
  const isFull = room.memberCount >= room.capacity

  return (
    <div className="friend-room">
      <p className="friend-room-text">
        <span className="friend-room-name">{room.name}</span>
        <span className="friend-room-meta">
          {room.topic} · {room.memberCount}/{room.capacity} kişi
        </span>
      </p>
      {isMyRoom ? (
        <button type="button" className="room-button" onClick={onOpenRooms}>
          Lobiye dön
        </button>
      ) : (
        <button
          type="button"
          className="room-button room-button--primary"
          disabled={studyRoom.busy || inOtherRoom || isFull}
          title={inOtherRoom ? 'Önce mevcut lobinden ayrılmalısın.' : undefined}
          onClick={() => onJoin(room.id)}
        >
          {isFull ? 'Dolu' : 'Katıl'}
        </button>
      )}
      {inOtherRoom && <p className="friend-room-hint">Katılmak için önce mevcut lobinden ayrılmalısın.</p>}
    </div>
  )
}

export default FriendRoomJoin
