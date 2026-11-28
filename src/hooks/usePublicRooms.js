import { useCallback, useEffect, useState } from 'react'
import { getRoomErrorMessage } from '../lib/roomErrors'
import { listPublicRooms } from '../lib/roomsApi'

// Herkese açık lobileri listeler. Arama metni değiştiğinde kısa bir gecikmeyle yeniden sorgular.
export default function usePublicRooms(search) {
  const [rooms, setRooms] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true
    const timer = setTimeout(
      () => {
        listPublicRooms(search.trim()).then(({ data, error: listError }) => {
          if (!active) return
          if (listError) {
            setError(getRoomErrorMessage(listError, 'Lobiler yüklenemedi. Lütfen tekrar dene.'))
            setStatus('error')
            return
          }
          setRooms(data)
          setError('')
          setStatus('ready')
        })
      },
      search ? 300 : 0,
    )

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [search, reloadToken])

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])

  return { rooms, status, error, reload }
}
