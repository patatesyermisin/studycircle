// Demo veriler: örnek değerlerdir, gerçek kullanıcı verisi değildir.
// Oturum açan kullanıcı, hedefler, çalışma lobileri ve arkadaşlar buradan değil, Supabase'ten gelir.
// Arayüz bu dosyadaki fonksiyonları kullanır; ileride gerçek bir veri kaynağı
// (ör. Supabase) bağlandığında yalnızca bu katman değiştirilmelidir.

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

export function getWeeklyStudy() {
  return weeklyStudy
}

export function getStreak() {
  return streak
}
