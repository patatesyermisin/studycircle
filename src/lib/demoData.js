// Demo veriler: kurgu kişiler ve örnek değerlerdir, gerçek kullanıcı verisi değildir.
// Arayüz bu dosyadaki fonksiyonları kullanır; ileride gerçek bir veri kaynağı
// (ör. Supabase) bağlandığında yalnızca bu katman değiştirilmelidir.

export const STATUS_LABELS = {
  focusing: 'Çalışıyor',
  break: 'Molada',
  idle: 'Müsait',
}

const currentUser = { id: 'u-defne', displayName: 'Defne', avatarTone: 'wood' }

const users = [
  { id: 'u-mert', displayName: 'Mert', avatarTone: 'sage' },
  { id: 'u-ece', displayName: 'Ece', avatarTone: 'primary' },
  { id: 'u-deniz', displayName: 'Deniz', avatarTone: 'wood' },
  { id: 'u-arda', displayName: 'Arda', avatarTone: 'sage' },
  { id: 'u-zeynep', displayName: 'Zeynep', avatarTone: 'primary' },
  { id: 'u-kerem', displayName: 'Kerem', avatarTone: 'wood' },
  { id: 'u-elif', displayName: 'Elif', avatarTone: 'sage' },
  { id: 'u-can', displayName: 'Can', avatarTone: 'primary' },
]

const rooms = [
  {
    id: 'room-forest-library',
    name: 'Orman Kütüphanesi',
    description: 'Sessizce birlikte çalışılan kütüphane odası.',
    themeKey: 'forest-library',
    participants: [
      { userId: 'u-mert', status: 'focusing' },
      { userId: 'u-ece', status: 'focusing' },
      { userId: 'u-deniz', status: 'break' },
      { userId: 'u-arda', status: 'focusing' },
      { userId: 'u-zeynep', status: 'focusing' },
      { userId: 'u-kerem', status: 'break' },
      { userId: 'u-elif', status: 'focusing' },
      { userId: 'u-can', status: 'focusing' },
    ],
  },
]

const friends = [
  { userId: 'u-mert', status: 'focusing', minutes: 52, roomId: 'room-forest-library' },
  { userId: 'u-ece', status: 'focusing', minutes: 28, roomId: 'room-forest-library' },
  { userId: 'u-deniz', status: 'break', minutes: 5, roomId: 'room-forest-library' },
]

const initialGoals = [
  { id: 'goal-1', title: 'Matematik tekrarı', detail: '30 soru çöz', completed: true },
  { id: 'goal-2', title: 'İngilizce çalış', detail: 'Kelime tekrarı (20 dk)', completed: false },
  { id: 'goal-3', title: 'Proje dosyasını tamamla', detail: '', completed: false },
]

const weeklyStudy = [
  { id: 'mon', label: 'Pzt', fullLabel: 'Pazartesi', minutes: 60 },
  { id: 'tue', label: 'Sal', fullLabel: 'Salı', minutes: 95 },
  { id: 'wed', label: 'Çar', fullLabel: 'Çarşamba', minutes: 55 },
  { id: 'thu', label: 'Per', fullLabel: 'Perşembe', minutes: 120 },
  { id: 'fri', label: 'Cum', fullLabel: 'Cuma', minutes: 105 },
  { id: 'sat', label: 'Cmt', fullLabel: 'Cumartesi', minutes: 150 },
  { id: 'sun', label: 'Paz', fullLabel: 'Pazar', minutes: 175 },
]

const streak = { days: 5 }

export function getCurrentUser() {
  return currentUser
}

export function getUserById(id) {
  return users.find((user) => user.id === id)
}

export function getRooms() {
  return rooms
}

export function getFeaturedRoom() {
  return rooms[0]
}

export function getFriends() {
  return friends.map((friend) => ({ ...friend, user: getUserById(friend.userId) }))
}

export function getInitialGoals() {
  return initialGoals
}

export function getWeeklyStudy() {
  return weeklyStudy
}

export function getStreak() {
  return streak
}
