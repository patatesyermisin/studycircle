import { AVATAR_BUCKET, forgetAvatarUrl } from './avatarUrls'
import { prepareAvatarImage } from './imageResize'
import { primeProfile, toPublicProfile } from './profileCache'
import { supabase } from './supabaseClient'

// profiles tablosu. Profil, hesap oluşturulduğunda veritabanı trigger'ı ile açılır.
// Okuma doğrudan tablodan; değişiklikler yalnızca RPC'lerle (update_my_profile, set_my_avatar,
// set_my_avatar_photo). Fotoğraflar özel "avatars" bucket'ındadır; veritabanında yalnızca yolu durur.

const NOT_CONFIGURED = { data: null, error: { code: 'not_configured' } }
const FULL_COLUMNS = 'id, username, display_name, avatar_key, avatar_path, country_code, bio'
const BASIC_COLUMNS = 'id, username, display_name'

export async function fetchProfile(userId) {
  if (!supabase) return NOT_CONFIGURED

  let result = await supabase.from('profiles').select(FULL_COLUMNS).eq('id', userId).maybeSingle()
  // Profil migration'ı henüz uygulanmadıysa (yeni kolonlar yok) temel alanlarla devam edilir.
  if (result.error?.code === '42703') {
    result = await supabase.from('profiles').select(BASIC_COLUMNS).eq('id', userId).maybeSingle()
  }

  const { data, error } = result
  if (error || !data) return { data: null, error }

  const profile = toPublicProfile(data)
  primeProfile(profile)
  return { data: profile, error: null }
}

async function rpc(name, params) {
  if (!supabase) return NOT_CONFIGURED
  const { data, error } = await supabase.rpc(name, params)
  return { data, error }
}

export async function updateMyProfile({ displayName, username, bio, countryCode }) {
  const { data, error } = await rpc('update_my_profile', {
    p_display_name: displayName,
    p_username: username,
    p_bio: bio,
    p_country_code: countryCode || null,
  })
  if (error) return { data: null, error }
  const profile = toPublicProfile(data)
  primeProfile(profile)
  return { data: profile, error: null }
}

// Gelişmiş profil (roller, eğitim, mesleki bilgiler, diller) ve paylaşım ayarları.
// Bu bilgiler profiles tablosunda DEĞİL, Data API'ye kapalı private.profile_details tablosundadır;
// yalnızca RPC ile okunur/yazılır. Başkalarının bilgileri get_user_profile → details ile,
// görünürlüğe göre sunucuda süzülmüş olarak gelir. Bu bilgiler profileCache'e konmaz (izleyiciye göre değişir).
export function toProfileDetails(row) {
  return {
    roles: row?.roles ?? [],
    rolesVisibility: row?.roles_visibility ?? 'only_me',
    educationLevel: row?.education_level ?? '',
    educationStage: row?.education_stage ?? '',
    // Katalog bölümü/üniversitesi seçildiyse kimliği; elle girildiyse yalnızca metin.
    departmentId: row?.department_id ?? '',
    department: row?.department ?? '',
    educationVisibility: row?.education_visibility ?? 'only_me',
    universityId: row?.university_id ?? '',
    university: row?.university ?? '',
    schoolVisibility: row?.school_visibility ?? 'only_me',
    gradeVisibility: row?.grade_visibility ?? 'only_me',
    company: row?.company ?? '',
    expertise: row?.expertise ?? '',
    workVisibility: row?.work_visibility ?? 'only_me',
    languages: row?.languages ?? [],
    languagesVisibility: row?.languages_visibility ?? 'only_me',
  }
}

export async function fetchMyProfileDetails() {
  const { data, error } = await rpc('get_my_profile_details')
  if (error) return { data: null, error }
  return { data: toProfileDetails(data), error: null }
}

export async function updateMyProfileDetails(details) {
  const { data, error } = await rpc('update_my_profile_details', {
    p_details: {
      roles: details.roles,
      roles_visibility: details.rolesVisibility,
      education_level: details.educationLevel || null,
      education_stage: details.educationStage || null,
      department_id: details.departmentId || null,
      department: details.departmentId ? null : details.department.trim() || null,
      education_visibility: details.educationVisibility,
      university_id: details.universityId || null,
      university: details.universityId ? null : details.university.trim() || null,
      school_visibility: details.schoolVisibility,
      grade_visibility: details.gradeVisibility,
      company: details.company.trim() || null,
      expertise: details.expertise.trim() || null,
      work_visibility: details.workVisibility,
      languages: details.languages,
      languages_visibility: details.languagesVisibility,
    },
  })
  if (error) return { data: null, error }
  return { data: toProfileDetails(data), error: null }
}

// Storage'daki dosyayı Storage API ile siler (SQL ile değil). Storage politikası profilde
// KULLANILAN dosyanın silinmesine izin vermez; bu durumda istek hiçbir şeyi silmez.
// Başarısız olursa sorun değil: bir sonraki yüklemeden önce kullanılmayan dosyalar yeniden temizlenir.
async function removeStoredFile(path) {
  if (!path || !supabase) return
  forgetAvatarUrl(path)
  await supabase.storage.from(AVATAR_BUCKET).remove([path])
}

// Hazır avatar seç (null: baş harfler). Fotoğraf varsa kaldırılır ve dosyası silinir.
export async function setMyAvatar(avatarKey) {
  const { data, error } = await rpc('set_my_avatar', { p_avatar_key: avatarKey })
  if (error) return { data: null, error }
  const profile = toPublicProfile(data.profile)
  primeProfile(profile)
  await removeStoredFile(data.old_path)
  return { data: profile, error: null }
}

export const removeAvatarPhoto = () => setMyAvatar(null)

// Klasörde, şu an kullanılan fotoğraf dışındaki dosyaları siler (yarım kalmış yüklemeler).
async function cleanUpUnusedFiles(userId, currentPath) {
  const { data, error } = await supabase.storage.from(AVATAR_BUCKET).list(userId, { limit: 20 })
  if (error || !data?.length) return
  const unused = data.map((item) => `${userId}/${item.name}`).filter((path) => path !== currentPath)
  if (unused.length) await supabase.storage.from(AVATAR_BUCKET).remove(unused)
}

// Fotoğraf yükle: hazırla → kullanılmayan dosyaları temizle → yükle → profile bağla → eskisini sil.
// * Profile bağlama başarısız görünürse (ör. yanıt ağda kayboldu) sunucudaki profil yeniden okunur:
//   yeni fotoğraf aslında bağlandıysa işlem başarılı sayılır ve yeni dosya silinmez.
// * Gerçekten bağlanmadıysa yeni dosya silinir; gereksiz dosya birikmez. Bağlıysa silme politikası
//   silmeye zaten izin vermez (ikinci güvence).
export async function uploadAvatarPhoto(userId, file, currentPath) {
  if (!supabase) return NOT_CONFIGURED

  let prepared
  try {
    prepared = await prepareAvatarImage(file)
  } catch (prepareError) {
    return { data: null, error: { code: prepareError.code ?? 'image_unreadable' } }
  }

  await cleanUpUnusedFiles(userId, currentPath)

  const path = `${userId}/${crypto.randomUUID()}.${prepared.extension}`
  const { error: uploadError } = await supabase.storage.from(AVATAR_BUCKET).upload(path, prepared.blob, {
    contentType: prepared.contentType,
    // Dosya adı her yüklemede değiştiği için içerik değişmez; uzun süre önbelleğe alınabilir.
    cacheControl: '31536000',
    upsert: false,
  })
  if (uploadError) return { data: null, error: { code: 'upload_failed', cause: uploadError } }

  const { data, error } = await rpc('set_my_avatar_photo', { p_path: path })
  if (error) {
    const current = await fetchProfile(userId)
    if (current.data?.avatarPath === path) {
      // Sunucuda başarılı olmuş, yalnızca yanıt ulaşmamış. Önceki fotoğraf artık bağlı değil.
      if (currentPath && currentPath !== path) await removeStoredFile(currentPath)
      return { data: current.data, error: null }
    }
    await removeStoredFile(path)
    return { data: null, error }
  }

  const profile = toPublicProfile(data.profile)
  primeProfile(profile)
  await removeStoredFile(data.old_path)
  return { data: profile, error: null }
}
