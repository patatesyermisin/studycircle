import { useCallback, useEffect, useState } from 'react'
import { getDbErrorMessage } from '../lib/dbErrors'
import { createGoal, deleteGoal, fetchGoalsInRange, setGoalCompleted, updateGoal } from '../lib/goalsApi'

// Hedefler ve Takvim sayfalarının hedefleri (mevcut goals tablosu ve RLS). Ana sayfadaki Bugünkü
// Odak ile aynı kayıtlar: her değişiklikten sonra onChange çağrılır (uygulama kabuğundaki bugünkü
// hedefler sessizce yenilenir). Arayüz yalnızca sunucu onayından sonra değişir.
export default function useGoalList(userId, { from = null, to = null, onChange } = {}) {
  const [goals, setGoals] = useState([])
  const [status, setStatus] = useState('loading')
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [pendingIds, setPendingIds] = useState(() => new Set())
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true
    fetchGoalsInRange(userId, from, to).then(({ data, error }) => {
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
  }, [userId, from, to, reloadToken])

  const reload = useCallback(() => {
    setStatus('loading')
    setReloadToken((token) => token + 1)
  }, [])

  function markPending(id, pending) {
    setPendingIds((current) => {
      const next = new Set(current)
      if (pending) next.add(id)
      else next.delete(id)
      return next
    })
  }

  function sortGoals(list) {
    return [...list].sort((a, b) => a.goalDate.localeCompare(b.goalDate) || a.createdAt.localeCompare(b.createdAt))
  }

  async function addGoal(title, goalDate) {
    const trimmed = title.trim()
    if (!trimmed) return false
    setActionError('')
    const { data, error } = await createGoal(userId, { title: trimmed, goalDate })
    if (error) {
      setActionError(getDbErrorMessage(error, 'Hedef kaydedilemedi. Lütfen tekrar dene.'))
      return false
    }
    setGoals((current) => sortGoals([...current, data]))
    onChange?.()
    return true
  }

  async function runOnGoal(id, action, fallback, apply) {
    if (pendingIds.has(id)) return false
    setActionError('')
    markPending(id, true)
    const { data, error } = await action()
    markPending(id, false)
    if (error) {
      setActionError(getDbErrorMessage(error, fallback))
      return false
    }
    setGoals((current) => sortGoals(apply(current, data)))
    onChange?.()
    return true
  }

  function toggleGoal(id) {
    const goal = goals.find((item) => item.id === id)
    if (!goal) return Promise.resolve(false)
    return runOnGoal(
      id,
      () => setGoalCompleted(id, !goal.completed),
      'Hedefin durumu güncellenemedi. Lütfen tekrar dene.',
      (current, data) => current.map((item) => (item.id === id ? data : item)),
    )
  }

  function editGoal(id, changes) {
    return runOnGoal(
      id,
      () => updateGoal(id, changes),
      'Hedef güncellenemedi. Lütfen tekrar dene.',
      (current, data) => current.map((item) => (item.id === id ? data : item)),
    )
  }

  function removeGoal(id) {
    return runOnGoal(id, () => deleteGoal(id), 'Hedef silinemedi. Lütfen tekrar dene.', (current) =>
      current.filter((item) => item.id !== id),
    )
  }

  return { goals, status, loadError, actionError, pendingIds, addGoal, toggleGoal, editGoal, removeGoal, reload }
}
