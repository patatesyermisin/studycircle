// Demo veriler: kurgu kişiler ve örnek değerlerdir, gerçek kullanıcı verisi değildir.
// Oturum açan kullanıcı, hedefler ve çalışma lobileri buradan değil, Supabase'ten gelir.
// Arayüz bu dosyadaki fonksiyonları kullanır; ileride gerçek bir veri kaynağı
// (ör. Supabase) bağlandığında yalnızca bu katman değiştirilmelidir.

export const STATUS_LABELS = {
  focusing: 'Çalışıyor',
  break: 'Molada',
  idle: 'Müsait',
}

const users = [
  { id: 'u-mert', displayName: 'Mert', avatarTone: 'sage' },
  { id: 'u-ece', displayName: 'Ece', avatarTone: 'primary' },
  { id: 'u-deniz', displayName: 'Deniz', avatarTone: 'wood' },
]

const friends = [
  { userId: 'u-mert', status: 'focusing', minutes: 52 },
  { userId: 'u-ece', status: 'focusing', minutes: 28 },
  { userId: 'u-deniz', status: 'break', minutes: 5 },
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

export function getUserById(id) {
  return users.find((user) => user.id === id)
}

export function getFriends() {
  return friends.map((friend) => ({ ...friend, user: getUserById(friend.userId) }))
}

export function getWeeklyStudy() {
  return weeklyStudy
}

export function getStreak() {
  return streak
}
