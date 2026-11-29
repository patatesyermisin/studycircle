import { useCallback, useEffect, useState } from 'react'
import { getDbErrorMessage } from '../lib/dbErrors'
import { toLocalDateKey } from '../lib/format'
import { createGoal, deleteGoal, fetchGoalsForDate, setGoalCompleted } from '../lib/goalsApi'

// Bugünün hedefleri Supabase'ten okunur ve yazılır.
// Arayüz yalnızca sunucu işlemi onayladıktan sonra güncellenir; başarısız işlem başarılı görünmez.
export default function useGoals(userId) {
  const [goalDate] = useState(() => toLocalDateKey())
  const [goals, setGoals] = useState([])
  const [status, setStatus] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [pendingIds, setPendingIds] = useState(() => new Set())
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true

    fetchGoalsForDate(userId, goalDate).then(({ data, error }) => {
      if (!active) return
      if (error) {
        setLoadError(getDbErrorMessage(error, 'Hedeflerin yüklenemedi. Lütfen tekrar dene.'))
        setStatus('error')
        return
      }
      setGoals(data)
      setLoadError('')
      setStatus('ready')
    })

    return () => {
      active = false
    }
  }, [userId, goalDate, reloadToken])

  const reload = useCallback(() => {
    setStatus('loading')
    setReloadToken((token) => token + 1)
  }, [])

  // Hedefler/Takvim sayfasında yapılan değişiklikten sonra yükleme ekranı göstermeden yeniler.
  const refresh = useCallback(() => setReloadToken((token) => token + 1), [])

  function markPending(id, pending) {
    setPendingIds((current) => {
      const next = new Set(current)
      if (pending) next.add(id)
      else next.delete(id)
      return next
    })
  }

  async function addGoal(title) {
    const trimmed = title.trim()
    if (!trimmed) return false

    setActionError('')
    const { data, error } = await createGoal(userId, { title: trimmed, goalDate })
    if (error) {
      setActionError(getDbErrorMessage(error, 'Hedef kaydedilemedi. Lütfen tekrar dene.'))
      return false
    }
    setGoals((current) => [...current, data])
    return true
  }

  async function toggleGoal(id) {
    const goal = goals.find((item) => item.id === id)
    if (!goal || pendingIds.has(id)) return

    setActionError('')
    markPending(id, true)
    const { data, error } = await setGoalCompleted(id, !goal.completed)
    markPending(id, false)

    if (error) {
      setActionError(getDbErrorMessage(error, 'Hedefin durumu güncellenemedi. Lütfen tekrar dene.'))
      return
    }
    setGoals((current) => current.map((item) => (item.id === id ? data : item)))
  }

  async function removeGoal(id) {
    if (pendingIds.has(id)) return

    setActionError('')
    markPending(id, true)
    const { error } = await deleteGoal(id)
    markPending(id, false)

    if (error) {
      setActionError(getDbErrorMessage(error, 'Hedef silinemedi. Lütfen tekrar dene.'))
      return
    }
    setGoals((current) => current.filter((item) => item.id !== id))
  }

  return {
    goals,
    status,
    loadError,
    actionError,
    pendingIds,
    addGoal,
    toggleGoal,
    removeGoal,
    reload,
    refresh,
  }
}
