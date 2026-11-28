import { useEffect } from 'react'
import { pingPresence } from '../lib/friendsApi'

// Lobi dışındaki yaklaşık "Çevrim içi" bilgisi için hafif sinyal.
// * Yalnızca sekme görünürken, 2 dk'da bir ve sekme görünür olduğunda gönderilir.
// * Lobideyken gönderilmez: mevcut 30 sn'lik lobi heartbeat'i zaten çevrim içi bilgisini sağlar.
// * Çoklu sekme: sunucu aynı kullanıcı için en fazla dakikada bir yazar; istemci de 60 sn içinde
//   tekrar göndermez.
const PING_INTERVAL_MS = 2 * 60 * 1000
const MIN_GAP_MS = 60 * 1000

export default function usePresencePing({ enabled }) {
  useEffect(() => {
    if (!enabled) return undefined

    let lastPingAt = 0

    function ping() {
      if (document.visibilityState !== 'visible') return
      const now = Date.now()
      if (now - lastPingAt < MIN_GAP_MS) return
      lastPingAt = now
      // Hata (ör. migration uygulanmamış) yalnızca çevrim içi bilgisini etkiler; sessizce geçilir.
      pingPresence()
    }

    ping()
    const intervalId = setInterval(ping, PING_INTERVAL_MS)
    document.addEventListener('visibilitychange', ping)

    return () => {
      clearInterval(intervalId)
      document.removeEventListener('visibilitychange', ping)
    }
  }, [enabled])
}
