import { useState } from 'react'
import { motion } from 'framer-motion'
import { Burst } from './Effects'
import { PROFILE, dayKey, shiftDay } from '../store'

export const HABITS = [
  { id: 'water', label: 'Water', icon: '💧', tone: 'blue', kind: 'count' },
  { id: 'skinAM', label: 'Skincare AM', icon: '🧴', tone: 'butter', kind: 'check' },
  { id: 'skinPM', label: 'Skincare PM', icon: '🌙', tone: 'pink', kind: 'check' },
  { id: 'reading', label: 'Reading', icon: '📖', tone: 'latte', kind: 'check' },
  { id: 'exercise', label: 'Exercise', icon: '🏃‍♀️', tone: 'leopard', kind: 'weekly', weeklyGoal: 3 },
]

export function isDone(habit, record = {}) {
  if (habit.kind === 'count') return (record[habit.id] || 0) >= PROFILE.waterGoal
  return Boolean(record[habit.id])
}

function streak(habit, history) {
  const today = dayKey()
  let day = isDone(habit, history[today]) ? today : shiftDay(today, -1)
  let n = 0
  while (isDone(habit, history[day])) {
    n += 1
    day = shiftDay(day, -1)
  }
  return n
}

function weekCount(habit, history) {
  const today = new Date()
  const monday = shiftDay(dayKey(), -((today.getDay() + 6) % 7))
  let n = 0
  for (let i = 0; i < 7; i++) if (history[shiftDay(monday, i)]?.[habit.id]) n += 1
  return n
}

function lastSeven(habit, history) {
  return Array.from({ length: 7 }, (_, i) => isDone(habit, history[shiftDay(dayKey(), i - 6)]))
}

export default function HabitCards({ history, setHistory }) {
  const today = dayKey()
  const record = history[today] || {}
  const [bursts, setBursts] = useState({})

  function update(id, value) {
    setHistory((h) => ({ ...h, [today]: { ...(h[today] || {}), [id]: value } }))
  }

  function celebrate(id) {
    setBursts((b) => ({ ...b, [id]: (b[id] || 0) + 1 }))
  }

  function tap(habit) {
    if (habit.kind === 'count') {
      const next = Math.min((record.water || 0) + 1, 20)
      update('water', next)
      celebrate(habit.id)
      return
    }
    const next = !record[habit.id]
    update(habit.id, next)
    if (next) celebrate(habit.id)
  }

  const doneCount = HABITS.filter((h) => isDone(h, record)).length

  return (
    <section className="card habits">
      <header className="card-head">
        <h2>Today's habits</h2>
        <span className="pill">{doneCount} of {HABITS.length} done</span>
      </header>
      <div className="habit-row">
        {HABITS.map((h, i) => {
          const done = isDone(h, record)
          const water = record.water || 0
          return (
            <motion.button
              key={h.id}
              className={`habit tone-${h.tone} ${done ? 'done' : ''}`}
              onClick={() => tap(h)}
              whileTap={{ scale: 0.92, rotate: -2 }}
              whileHover={{ y: -4 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, type: 'spring', stiffness: 260, damping: 18 }}
            >
              {bursts[h.id] > 0 && <Burst key={bursts[h.id]} symbols={h.id === 'water' ? ['💧', '✨', '💙'] : undefined} />}
              <span className="habit-top">
                <span className="habit-icon">{h.icon}</span>
                <span className={`tick ${done ? 'on' : ''}`}>{done ? '✓' : ''}</span>
              </span>
              <span className="habit-label">{h.label}</span>
              {h.kind === 'count' && (
                <span className="habit-sub">
                  <span className="water-bar"><span style={{ width: `${Math.min(water / PROFILE.waterGoal, 1) * 100}%` }} /></span>
                  {water}/{PROFILE.waterGoal} glasses · tap +1
                </span>
              )}
              {h.kind === 'check' && <span className="habit-sub">🔥 {streak(h, history)} day streak</span>}
              {h.kind === 'weekly' && (
                <span className="habit-sub">{weekCount(h, history)}/{h.weeklyGoal} this week</span>
              )}
              <span className="dots">
                {lastSeven(h, history).map((on, j) => <i key={j} className={on ? 'on' : ''} />)}
              </span>
            </motion.button>
          )
        })}
      </div>
      {(record.water || 0) > 0 && (
        <button className="link-btn" onClick={() => update('water', Math.max((record.water || 0) - 1, 0))}>
          undo a glass
        </button>
      )}
    </section>
  )
}
