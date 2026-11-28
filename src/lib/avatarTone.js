// Kullanıcı kimliğinden kararlı bir avatar tonu: aynı kişi katılımcı kartında ve sohbette aynı renkte görünür.
const AVATAR_TONES = ['sage', 'primary', 'wood']

export function avatarToneFor(userId) {
  let sum = 0
  for (const char of userId ?? '') sum += char.charCodeAt(0)
  return AVATAR_TONES[sum % AVATAR_TONES.length]
}
