import { CHAT_IMAGE_BUCKET } from './chatImageUrls'
import { supabase } from './supabaseClient'

// Sohbet fotoğrafı yükleme (lobi sohbeti ve DM ortak).
// Akış: (1) sunucudan yükleme hakkı al — yolu sunucu üretir; (2) dosyayı bu yola yükle;
// (3) mesajı gönderirken sunucu dosyayı doğrulayıp mesaja bağlar (chatApi / dmApi).
// İptal sırası: (a) cancel_chat_images — sunucu kaydı satır kilidi altında iptal eder (mesaja
// bağlanmışsa iptal ETMEZ); (b) yalnızca iptal edilen kayıtların dosyaları Storage API ile silinir.
// Storage silme politikası iptal edilmiş ve bağlanmamış kayıt ister; yanıtı kaybolan başarılı bir
// gönderimin dosyası bu yüzden yanlışlıkla silinmez. Kayıtlar silinmez (hız sınırı iptalle aşılamaz).

const NOT_CONFIGURED = { data: null, error: { code: 'not_configured' } }
// Eski bekleyen yüklemeler en fazla bu sıklıkla temizlenir.
const STALE_CLEANUP_INTERVAL_MS = 10 * 60 * 1000
let lastStaleCleanupAt = 0

async function rpc(name, params) {
  if (!supabase) return NOT_CONFIGURED
  const { data, error } = await supabase.rpc(name, params)
  return { data, error }
}

// Gönderim bu kodlarla reddedilirse yüklenen dosya artık kullanılamaz (ör. 1 saat geçti, dosya
// eksik); bir sonraki denemede fotoğraf yeniden yüklenir. Diğer hatalarda (spam sınırı, ağ) aynı
// yükleme korunur ve tekrar denemede yeniden yüklenmez.
export const IMAGE_REUPLOAD_CODES = new Set(['image_not_available', 'image_not_uploaded', 'image_invalid'])

export function toChatImage(row) {
  if (!row) return null
  return { id: row.id, path: row.path, width: row.width, height: row.height }
}

// Kayıtları sunucuda iptal eder, ardından YALNIZCA iptal edilen kayıtların dosyalarını siler.
// uploads: [{ imageId, path }]. Hatalar sessizce geçilir (bir sonraki temizlikte tekrar denenir).
async function cancelAndRemove(uploads) {
  if (!uploads.length || !supabase) return
  const { data: cancelledIds, error } = await rpc('cancel_chat_images', {
    p_ids: uploads.map((upload) => upload.imageId),
  })
  if (error || !cancelledIds?.length) return
  const cancelled = new Set(cancelledIds)
  const paths = uploads.filter((upload) => cancelled.has(upload.imageId)).map((upload) => upload.path)
  if (paths.length) await supabase.storage.from(CHAT_IMAGE_BUCKET).remove(paths)
}

// Fotoğrafı kaldırma / iptal / başarısız yükleme. Mesaja bağlanmış yükleme iptal edilmez ve silinmez.
export async function discardChatImage(upload) {
  if (!upload) return
  await cancelAndRemove([upload])
}

// Dosyası hâlâ duran, iptal edilmiş veya 15 dk'dan eski gönderilmemiş yüklemelerin temizliği
// (ör. sekme kapanınca yarım kalanlar). Yeni yüklemeden önce en fazla 10 dk'da bir çalışır.
async function cleanUpStaleUploads() {
  if (Date.now() - lastStaleCleanupAt < STALE_CLEANUP_INTERVAL_MS) return
  lastStaleCleanupAt = Date.now()
  const { data, error } = await rpc('get_my_stale_chat_uploads')
  if (error || !data?.length) return
  await cancelAndRemove(data.map((row) => ({ imageId: row.id, path: row.path })))
}

// Hazırlanmış (yeniden kodlanmış) fotoğrafı yükler.
// scope: 'room' (target = lobi kimliği) | 'dm' (target = karşı tarafın kullanıcı kimliği).
export async function uploadChatImage({ scope, target, prepared }) {
  if (!supabase) return NOT_CONFIGURED

  await cleanUpStaleUploads()

  const slot = await rpc('create_chat_image_upload', {
    p_scope: scope,
    p_target: target,
    p_mime_type: prepared.contentType,
    p_width: prepared.width,
    p_height: prepared.height,
    p_size_bytes: prepared.blob.size,
  })
  if (slot.error) return { data: null, error: slot.error }

  const upload = { imageId: slot.data.id, path: slot.data.path, width: prepared.width, height: prepared.height }

  const { error: uploadError } = await supabase.storage.from(CHAT_IMAGE_BUCKET).upload(upload.path, prepared.blob, {
    contentType: prepared.contentType,
    // Dosya adı benzersiz ve içerik değişmez.
    cacheControl: '31536000',
    upsert: false,
  })

  if (uploadError) {
    // Yarım kalmış olabilecek dosya ve kayıt temizlenir.
    await discardChatImage(upload)
    return { data: null, error: { code: 'upload_failed', cause: uploadError } }
  }

  return { data: upload, error: null }
}
