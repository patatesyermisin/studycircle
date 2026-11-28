import { useEffect, useState } from 'react'

// Ekrandaki sayaçlar için düzenli güncellenen zaman. Sayaç değeri bu zamandan
// ve sunucu zaman damgalarından hesaplanır; aralığın kendisi süre biriktirmez.
export default function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])

  return now
}
