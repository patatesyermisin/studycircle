import { useEffect, useRef } from 'react'
import './chatImages.css'

// Fotoğrafın büyük önizlemesi. Native <dialog>: Escape ile kapanır, odak pencerede kalır.
// Arka plana tıklayınca da kapanır.
function ImageViewerDialog({ url, alt, onClose }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="image-viewer"
      aria-label={alt}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current.close()
      }}
    >
      <div className="image-viewer-body">
        <button
          type="button"
          className="image-viewer-close"
          aria-label="Fotoğrafı kapat"
          onClick={() => dialogRef.current?.close()}
        >
          ×
        </button>
        <img className="image-viewer-img" src={url} alt={alt} />
      </div>
    </dialog>
  )
}

export default ImageViewerDialog
