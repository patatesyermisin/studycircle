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
