// Hazır avatarlar: uygulama içindeki özgün SVG çizimleri (src/components/PresetAvatar.jsx).
// Veritabanında yalnızca anahtar saklanır; liste migration'daki izinli değerlerle aynı olmalı
// (supabase/migrations/20261128150000_extend_profiles.sql → profiles_avatar_key_values).
export const AVATAR_PRESETS = [
  { key: 'fox', label: 'Tilki' },
  { key: 'owl', label: 'Baykuş' },
  { key: 'bear', label: 'Ayı' },
  { key: 'deer', label: 'Geyik' },
  { key: 'rabbit', label: 'Tavşan' },
  { key: 'squirrel', label: 'Sincap' },
  { key: 'panda', label: 'Panda' },
  { key: 'cat', label: 'Kedi' },
  { key: 'hedgehog', label: 'Kirpi' },
  { key: 'frog', label: 'Kurbağa' },
]

export function isAvatarKey(key) {
  return AVATAR_PRESETS.some((preset) => preset.key === key)
}
