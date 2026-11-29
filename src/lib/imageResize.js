// Profil fotoğrafı hazırlama (tarayıcıda, ek paket olmadan).
// * Yalnızca JPEG, PNG ve WebP; orijinal dosya en fazla 5 MB.
// * Kare olarak ortadan kırpılır ve en fazla 512x512 piksele küçültülür.
// * WebP (desteklenmiyorsa JPEG) olarak sıkıştırılır; hedef ~200 KB altı.
// Dosya bir resim olarak çözülemezse (ör. uzantısı değiştirilmiş başka bir dosya) reddedilir.

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_ORIGINAL_BYTES = 5 * 1024 * 1024
const MAX_SIZE_PX = 512
const TARGET_BYTES = 200 * 1024
const QUALITY_STEPS = [0.85, 0.75, 0.65, 0.55]

export class ImagePrepareError extends Error {
  constructor(code) {
    super(code)
    this.code = code
  }
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

async function decode(file) {
  if (typeof createImageBitmap === 'function') {
    // EXIF yönü dikkate alınır (telefon fotoğrafları yan dönmez).
    return createImageBitmap(file, { imageOrientation: 'from-image' })
  }
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    return image
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function prepareAvatarImage(file) {
  if (!file || !ALLOWED_IMAGE_TYPES.includes(file.type)) throw new ImagePrepareError('image_type')
  if (file.size > MAX_ORIGINAL_BYTES) throw new ImagePrepareError('image_too_large')

  let source
  try {
    source = await decode(file)
  } catch {
    throw new ImagePrepareError('image_unreadable')
  }

  const width = source.width
  const height = source.height
  if (!width || !height) throw new ImagePrepareError('image_unreadable')

  const side = Math.min(width, height)
  const target = Math.min(MAX_SIZE_PX, side)
  const canvas = document.createElement('canvas')
  canvas.width = target
  canvas.height = target
  const context = canvas.getContext('2d')
  context.imageSmoothingQuality = 'high'
  context.drawImage(source, (width - side) / 2, (height - side) / 2, side, side, 0, 0, target, target)
  source.close?.()

  // Tarayıcı WebP üretemiyorsa toBlob PNG döndürür; bu durumda JPEG kullanılır.
  let type = 'image/webp'
  let blob = null
  for (const quality of QUALITY_STEPS) {
    blob = await canvasToBlob(canvas, type, quality)
    if (blob && type === 'image/webp' && blob.type !== 'image/webp') {
      type = 'image/jpeg'
      blob = await canvasToBlob(canvas, type, quality)
    }
    if (blob && blob.size <= TARGET_BYTES) break
  }

  if (!blob) throw new ImagePrepareError('image_unreadable')
  return { blob, contentType: type, extension: type === 'image/webp' ? 'webp' : 'jpg' }
}

// Sohbet fotoğrafı hazırlama (lobi sohbeti ve DM; ek paket yok).
// * Girdi: JPEG/JPG, PNG, WebP; orijinal en fazla 5 MB. GIF, SVG, PDF, video vb. kabul edilmez.
// * Dosya gerçekten bir resim olarak çözülebilmeli; boyutları makul olmalı (16 px – 12000 px).
// * Kırpılmaz; uzun kenar en fazla 1600 px. WebP (desteklenmiyorsa JPEG), en fazla 500 KB:
//   önce kalite, gerekirse boyut kademeli düşürülür.
// * Canvas'a çizilip yeniden kodlandığı için EXIF, konum (GPS) ve diğer metadata atılır.
//   Saydam PNG'ler beyaz zemine çizilir (JPEG'de siyah görünmesin).
export const CHAT_IMAGE_MAX_BYTES = 500 * 1024
const CHAT_IMAGE_MAX_SIDE = 1600
const CHAT_IMAGE_MIN_SIDE = 16
const CHAT_IMAGE_MAX_SOURCE_SIDE = 12000
const CHAT_QUALITY_STEPS = [0.82, 0.72, 0.62, 0.52]
const CHAT_SCALE_STEPS = [1, 0.8, 0.64, 0.5]

function drawScaled(source, width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  context.imageSmoothingQuality = 'high'
  context.drawImage(source, 0, 0, width, height)
  return canvas
}

export async function prepareChatImage(file) {
  if (!file || !ALLOWED_IMAGE_TYPES.includes(file.type)) throw new ImagePrepareError('image_type')
  if (file.size > MAX_ORIGINAL_BYTES) throw new ImagePrepareError('image_too_large')

  let source
  try {
    source = await decode(file)
  } catch {
    throw new ImagePrepareError('image_unreadable')
  }

  const sourceWidth = source.width
  const sourceHeight = source.height
  if (!sourceWidth || !sourceHeight) {
    source.close?.()
    throw new ImagePrepareError('image_unreadable')
  }
  if (
    Math.min(sourceWidth, sourceHeight) < CHAT_IMAGE_MIN_SIDE ||
    Math.max(sourceWidth, sourceHeight) > CHAT_IMAGE_MAX_SOURCE_SIDE
  ) {
    source.close?.()
    throw new ImagePrepareError('image_dimensions')
  }

  const baseScale = Math.min(1, CHAT_IMAGE_MAX_SIDE / Math.max(sourceWidth, sourceHeight))
  let type = 'image/webp'
  let result = null

  try {
    for (const scaleStep of CHAT_SCALE_STEPS) {
      const width = Math.max(1, Math.round(sourceWidth * baseScale * scaleStep))
      const height = Math.max(1, Math.round(sourceHeight * baseScale * scaleStep))
      const canvas = drawScaled(source, width, height)

      for (const quality of CHAT_QUALITY_STEPS) {
        let blob = await canvasToBlob(canvas, type, quality)
        // Tarayıcı WebP üretemiyorsa toBlob PNG döndürür; bu durumda JPEG kullanılır.
        if (blob && type === 'image/webp' && blob.type !== 'image/webp') {
          type = 'image/jpeg'
          blob = await canvasToBlob(canvas, type, quality)
        }
        if (blob && blob.size <= CHAT_IMAGE_MAX_BYTES) {
          result = { blob, width, height }
          break
        }
      }
      if (result) break
    }
  } finally {
    source.close?.()
  }

  if (!result) throw new ImagePrepareError('image_too_large')
  return { ...result, contentType: type }
}
