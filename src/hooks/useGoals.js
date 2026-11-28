import { useState } from 'react'

// Hedefler yalnızca tarayıcı belleğinde tutulur; sayfa yenilenince veya kullanıcı değişince silinir.
// Gerçek kullanıcıya demo hedef gösterilmemesi için boş listeyle başlar.
export default function useGoals() {
  const [goals, setGoals] = useState([])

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
