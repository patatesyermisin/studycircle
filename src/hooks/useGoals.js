import { useState } from 'react'
import { getInitialGoals } from '../lib/demoData'

// Hedefler yalnızca tarayıcı belleğinde tutulur; sayfa yenilenince demo verisine döner.
export default function useGoals() {
  const [goals, setGoals] = useState(getInitialGoals)

  function addGoal(title) {
    const trimmed = title.trim()
    if (!trimmed) return

    setGoals((current) => [
      ...current,
      { id: crypto.randomUUID(), title: trimmed, detail: '', completed: false },
    ])
  }

  function toggleGoal(id) {
    setGoals((current) =>
      current.map((goal) =>
        goal.id === id ? { ...goal, completed: !goal.completed } : goal,
      ),
    )
  }

  return { goals, addGoal, toggleGoal }
}
