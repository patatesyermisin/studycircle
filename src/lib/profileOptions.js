// Gelişmiş profil ve lobi filtreleri için hazır seçenekler.
// Kodlar veritabanıyla AYNI olmalı: supabase/migrations/20261130100000_profile_details.sql
// (private.role_codes, private.language_codes, private.education_level_codes,
// private.education_stage_codes, private.visibility_codes). Sunucu da aynı kuralları doğrular.

export const MAX_ROLES = 3
export const MAX_LANGUAGES = 10
export const DETAIL_TEXT_MIN = 2
export const DETAIL_TEXT_MAX = 80

// Roller kullanıcı beyanıdır; doğrulanmış unvan veya yönetim yetkisi anlamına gelmez.
export const ROLES = [
  { code: 'student', label: 'Öğrenci', icon: 'cap' },
  { code: 'teacher', label: 'Öğretmen', icon: 'book' },
  { code: 'academic', label: 'Akademisyen', icon: 'book' },
  { code: 'researcher', label: 'Araştırmacı', icon: 'flask' },
  { code: 'entrepreneur', label: 'Girişimci', icon: 'rocket' },
  { code: 'employee', label: 'Çalışan', icon: 'briefcase' },
  { code: 'ceo_founder', label: 'CEO / Kurucu', icon: 'rocket' },
  { code: 'freelancer', label: 'Freelancer', icon: 'laptop' },
  { code: 'graduate', label: 'Mezun', icon: 'cap' },
  { code: 'other', label: 'Diğer', icon: 'star' },
]

const ROLE_BY_CODE = Object.fromEntries(ROLES.map((role) => [role.code, role]))
export const getRole = (code) => ROLE_BY_CODE[code] ?? { code, label: code, icon: 'star' }

export const EDUCATION_LEVELS = [
  { code: 'middle_school', label: 'Ortaokul' },
  { code: 'high_school', label: 'Lise' },
  { code: 'associate', label: 'Ön lisans' },
  { code: 'bachelor', label: 'Lisans' },
  { code: 'master', label: 'Yüksek lisans' },
  { code: 'doctorate', label: 'Doktora' },
  { code: 'graduate', label: 'Mezun' },
  { code: 'other', label: 'Diğer' },
]

const LEVEL_BY_CODE = Object.fromEntries(EDUCATION_LEVELS.map((level) => [level.code, level]))
export const getEducationLevelLabel = (code) => LEVEL_BY_CODE[code]?.label ?? code

const STAGE_LABELS = {
  grade_5: '5. sınıf',
  grade_6: '6. sınıf',
  grade_7: '7. sınıf',
  grade_8: '8. sınıf',
  prep: 'Hazırlık',
  grade_9: '9. sınıf',
  grade_10: '10. sınıf',
  grade_11: '11. sınıf',
  grade_12: '12. sınıf',
  year_1: '1. sınıf',
  year_2: '2. sınıf',
  year_3: '3. sınıf',
  year_4: '4. sınıf',
  year_5: '5. sınıf',
  year_6: '6. sınıf',
  coursework: 'Ders dönemi',
  qualification: 'Yeterlik',
  thesis: 'Tez dönemi',
}

// Eğitim seviyesine göre izin verilen sınıf/dönemler (mezun ve diğer için sınıf yok).
const STAGES_BY_LEVEL = {
  middle_school: ['grade_5', 'grade_6', 'grade_7', 'grade_8'],
  high_school: ['prep', 'grade_9', 'grade_10', 'grade_11', 'grade_12'],
  associate: ['prep', 'year_1', 'year_2'],
  bachelor: ['prep', 'year_1', 'year_2', 'year_3', 'year_4', 'year_5', 'year_6'],
  master: ['coursework', 'thesis'],
  doctorate: ['coursework', 'qualification', 'thesis'],
}

export function getStagesForLevel(level) {
  return (STAGES_BY_LEVEL[level] ?? []).map((code) => ({ code, label: STAGE_LABELS[code] }))
}

export const getStageLabel = (code) => STAGE_LABELS[code] ?? code

// Lobi filtrelerindeki sınıf anahtarı: '<seviye>:<sınıf>' → "Lisans · 2. sınıf"
export function getStageKeyLabel(key) {
  const [level, stage] = String(key).split(':')
  return `${getEducationLevelLabel(level)} · ${getStageLabel(stage)}`
}

// Ortaokul ve lise: yaş doğrulaması olmadığından okul ve sınıf herkese açılamaz (sunucu da uygular).
export const isProtectedLevel = (level) => level === 'middle_school' || level === 'high_school'

export const VISIBILITY_OPTIONS = [
  { code: 'only_me', label: 'Yalnızca ben' },
  { code: 'friends', label: 'Arkadaşlarım' },
  { code: 'everyone', label: 'Herkes' },
]

// ISO 639-1. Profil dilleri ve lobi çalışma dili ortak listedir.
const LANGUAGE_CODES = (
  'tr en de fr es it pt ru ar fa ku az ka hy el bg ro hu pl cs sk uk sr hr bs sq mk sl nl sv no da ' +
  'fi is et lv lt he hi ur bn pa ta te ml mr gu id ms th vi zh ja ko sw am ha yo zu tl kk uz ky tk mn'
).split(' ')

let languageNames = null
try {
  languageNames = new Intl.DisplayNames(['tr'], { type: 'language' })
} catch {
  languageNames = null
}

export function getLanguageName(code) {
  if (!code) return 'Belirtilmemiş'
  try {
    const name = languageNames?.of(code) ?? code
    return name.charAt(0).toLocaleUpperCase('tr') + name.slice(1)
  } catch {
    return code
  }
}

// Türkçe ve İngilizce başta, diğerleri Türkçe alfabetik sırada.
export const LANGUAGES = LANGUAGE_CODES.map((code) => ({ code, name: getLanguageName(code) })).sort((a, b) => {
  const priority = { tr: 0, en: 1 }
  const pa = priority[a.code] ?? 2
  const pb = priority[b.code] ?? 2
  if (pa !== pb) return pa - pb
  return a.name.localeCompare(b.name, 'tr')
})
