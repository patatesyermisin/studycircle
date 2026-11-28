import { useEffect, useState } from 'react'
import { fetchInviteCode } from '../../lib/roomsApi'

function formatCode(code) {
  return code.match(/.{1,4}/g)?.join('-') ?? code
}

// Davetli lobilerde davet kodu yalnızca lobi üyelerine sunucudan getirilir.
function InviteCodePanel({ roomId }) {
  const [code, setCode] = useState(null)
  const [status, setStatus] = useState('loading')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true
    fetchInviteCode(roomId).then(({ data, error }) => {
      if (!active) return
      if (error || !data) {
        setStatus('error')
        return
      }
      setCode(data)
      setStatus('ready')
    })
    return () => {
      active = false
    }
  }, [roomId])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(formatCode(code))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="invite-panel" aria-labelledby="invite-panel-title">
      <h2 id="invite-panel-title" className="invite-panel-title">
        Davet kodu
      </h2>
      {status === 'loading' && <p className="invite-panel-hint">Yükleniyor…</p>}
      {status === 'error' && <p className="invite-panel-hint">Davet kodu alınamadı.</p>}
      {status === 'ready' && (
        <>
          <div className="invite-panel-row">
            <code className="invite-panel-code">{formatCode(code)}</code>
            <button type="button" className="room-button" onClick={handleCopy}>
              {copied ? 'Kopyalandı' : 'Kopyala'}
            </button>
          </div>
          <p className="invite-panel-hint">Bu kodu yalnızca birlikte çalışmak istediğin kişilerle paylaş.</p>
        </>
      )}
    </section>
  )
}

export default InviteCodePanel
