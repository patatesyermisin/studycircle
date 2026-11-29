import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import './InfoTooltip.css'

// Küçük bilgi ikonu (daire içinde "?") ve açıklama balonu ("toggletip").
// * Fare ile üzerine gelince açılır, ayrılınca kapanır; tıklama/dokunma açık tutar veya kapatır.
// * Klavye: buton odaklanabilir; Enter/Space açar-kapatır, Escape kapatır. İçerik açılınca
//   role="status" ile ekran okuyucuya bildirilir; buton aria-expanded taşır.
// * Dışarı tıklama kapatır. Balon position: fixed ile ekrana göre konumlanır ve ekran içinde kalır;
//   bileşenin kendi içinde çizildiği için native <dialog> içinde de çalışır (taşan kart kesmez).
function InfoTooltip({ label, children, size = 18 }) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const buttonRef = useRef(null)
  const bubbleRef = useRef(null)
  const wrapperRef = useRef(null)

  function close() {
    setOpen(false)
    setPinned(false)
  }

  useLayoutEffect(() => {
    if (!open) return undefined
    function place() {
      const button = buttonRef.current
      const bubble = bubbleRef.current
      if (!button || !bubble) return
      const rect = button.getBoundingClientRect()
      const viewportWidth = document.documentElement.clientWidth
      const width = Math.min(260, viewportWidth - 16)
      bubble.style.width = `${width}px`
      const left = Math.min(Math.max(8, rect.left + rect.width / 2 - width / 2), viewportWidth - width - 8)
      const height = bubble.offsetHeight
      const below = rect.bottom + 8 + height <= window.innerHeight || rect.top < height + 16
      bubble.style.left = `${left}px`
      bubble.style.top = `${below ? rect.bottom + 6 : rect.top - height - 6}px`
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    function handlePointerDown(event) {
      if (!wrapperRef.current?.contains(event.target)) close()
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        // Açık bir <dialog> içindeyse yalnızca balon kapanır, pencere kapanmaz.
        event.preventDefault()
        event.stopPropagation()
        close()
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown, true)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [open])

  return (
    <span
      ref={wrapperRef}
      className="info-tooltip"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setOpen(true)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse' && !pinned) setOpen(false)
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="info-tooltip-button"
        aria-label={`Bilgi: ${label}`}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        style={{ width: size, height: size }}
        onClick={() => {
          if (open && pinned) close()
          else {
            setOpen(true)
            setPinned(true)
          }
        }}
      >
        <span aria-hidden="true">?</span>
      </button>
      <span role="status" className="info-tooltip-live">
        {open && (
          <span ref={bubbleRef} id={id} className="info-tooltip-bubble">
            {children}
          </span>
        )}
      </span>
    </span>
  )
}

export default InfoTooltip
