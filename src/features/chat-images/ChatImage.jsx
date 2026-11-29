import { useEffect, useRef, useState } from 'react'
import useChatImageUrl from '../../hooks/useChatImageUrl'
import ImageViewerDialog from './ImageViewerDialog'
import './chatImages.css'

// Sohbet balonundaki fotoğraf (lobi sohbeti ve DM ortak).
// * Yer önceden ayrılır (genişlik/yükseklik oranı): görsel yüklenince mesaj alanı zıplamaz,
//   kullanıcının kaydırma konumu bozulmaz.
// * İmzalı URL yalnızca görsel ekrana yaklaşınca istenir (gereksiz istek yok).
// * Tıklayınca büyük önizleme açılır. Görsel <img> olarak gösterilir; içerik yorumlanmaz.
// image null ise (süresi dolmuş veya kaldırılmış) yer tutucu gösterilir.
function ChatImage({ image, label = 'Sohbet fotoğrafı' }) {
  const frameRef = useRef(null)
  // IntersectionObserver yoksa (çok eski tarayıcı) görsel hemen yüklenir.
  const [visible, setVisible] = useState(() => typeof IntersectionObserver !== 'function')
  const [loadFailed, setLoadFailed] = useState(false)
  const [viewing, setViewing] = useState(false)
  const { url, failed } = useChatImageUrl(image?.path ?? null, visible)

  useEffect(() => {
    const frame = frameRef.current
    if (!frame || visible) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(frame)
    return () => observer.disconnect()
  }, [visible])

  if (!image) {
    return <p className="chat-image-missing">Fotoğraf artık kullanılamıyor.</p>
  }

  const unavailable = loadFailed || (failed && !url)

  return (
    <>
      <button
        ref={frameRef}
        type="button"
        className="chat-image-frame"
        style={{ aspectRatio: `${image.width} / ${image.height}` }}
        onClick={() => url && !unavailable && setViewing(true)}
        disabled={!url || unavailable}
        aria-label={`${label}: büyüt`}
      >
        {url && !unavailable && (
          <img
            className="chat-image-img"
            src={url}
            alt=""
            width={image.width}
            height={image.height}
            loading="lazy"
            decoding="async"
            onError={() => setLoadFailed(true)}
          />
        )}
        {!url && !unavailable && <span className="chat-image-placeholder">Fotoğraf yükleniyor…</span>}
        {unavailable && <span className="chat-image-placeholder">Fotoğraf yüklenemedi.</span>}
      </button>
      {viewing && url && <ImageViewerDialog url={url} alt={label} onClose={() => setViewing(false)} />}
    </>
  )
}

export default ChatImage
