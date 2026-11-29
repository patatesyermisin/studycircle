import { useRef } from 'react'
import { ALLOWED_IMAGE_TYPES } from '../../lib/imageResize'
import './chatImages.css'

// Yazma alanı için fotoğraf ekleme butonu ve gönderim öncesi önizleme (lobi sohbeti ve DM ortak).
// attachment: useImageAttachment sonucu.
export function ImageAttachButton({ attachment, disabled, inputId }) {
  const inputRef = useRef(null)

  return (
    <>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(',')}
        className="visually-hidden"
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Aynı dosya tekrar seçilebilsin.
          event.target.value = ''
          if (file) attachment.pick(file)
        }}
      />
      <button
        type="button"
        className="room-button chat-image-attach"
        disabled={disabled || attachment.busy}
        onClick={() => inputRef.current?.click()}
      >
        {attachment.hasImage ? 'Fotoğrafı değiştir' : 'Fotoğraf ekle'}
      </button>
    </>
  )
}

export function ImageAttachPreview({ attachment }) {
  if (!attachment.hasImage && !attachment.error) return null

  return (
    <div className="chat-image-preview" aria-live="polite">
      {attachment.previewUrl && (
        <img className="chat-image-preview-img" src={attachment.previewUrl} alt="Gönderilecek fotoğrafın önizlemesi" />
      )}
      <div className="chat-image-preview-info">
        {attachment.status === 'preparing' && <span>Fotoğraf hazırlanıyor…</span>}
        {attachment.status === 'ready' && <span>Fotoğraf gönderime hazır. İstersen açıklama yaz.</span>}
        {attachment.status === 'uploading' && <span>Fotoğraf yükleniyor…</span>}
        {attachment.status === 'uploaded' && <span>Fotoğraf yüklendi; gönderim bekleniyor.</span>}
        {attachment.error && (
          <span className="chat-image-preview-error" role="alert">
            {attachment.error}
          </span>
        )}
        {attachment.hasImage ? (
          <button
            type="button"
            className="room-link-button"
            disabled={attachment.status === 'uploading'}
            onClick={attachment.remove}
          >
            Fotoğrafı kaldır
          </button>
        ) : (
          <button type="button" className="room-link-button" onClick={attachment.clearError}>
            Kapat
          </button>
        )}
      </div>
    </div>
  )
}
