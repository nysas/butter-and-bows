import { useState } from 'react'
import { motion } from 'framer-motion'
import { Win } from './Pixel'
import { XpPop } from './Effects'
import { XP } from '../game'
import { PROFILE, dayKey, shiftDay } from '../store'

export const HABITS = [
  { id: 'water', label: 'Water', icon: '💧', tone: 'blue', kind: 'count' },
  { id: 'skinAM', label: 'Skincare AM', icon: '🧴', tone: 'butter', kind: 'check' },
  { id: 'skinPM', label: 'Skincare PM', icon: '🌙', tone: 'pink', kind: 'check' },
  { id: 'reading', label: 'Reading', icon: '📖', tone: 'latte', kind: 'check' },
  { id: 'exercise', label: 'Exercise', icon: '🏃‍♀️', tone: 'pink', kind: 'weekly', weeklyGoal: 3 },
]

export function isDone(habit, record = {}) {
  if (habit.kind === 'count') return (record[habit.id] || 0) >= PROFILE.waterGoal
  return Boolean(record[habit.id])
}

function weekCount(habit, history) {
  const monday = shiftDay(dayKey(), -((new Date().getDay() + 6) % 7))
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
  const [pops, setPops] = useState({})

  function update(id, value) {
    setHistory((h) => ({ ...h, [today]: { ...(h[today] || {}), [id]: value } }))
  }

  function pop(id, amount) {
    setPops((p) => ({ ...p, [id]: { n: (p[id]?.n || 0) + 1, amount } }))
  }

  function tap(habit) {
    if (habit.kind === 'count') {
      update('water', Math.min((record.water || 0) + 1, 20))
      pop(habit.id, XP.glass)
      return
    }
    const next = !record[habit.id]
    update(habit.id, next)
    if (next) pop(habit.id, XP.habit)
  }

  const doneCount = HABITS.filter((h) => isDone(h, record)).length
  const water = record.water || 0

  return (
    <Win title="TODAY'S HABITS" tone="pink" className="habits" extra={<span className="px-pill">{doneCount}/{HABITS.length} done</span>}>
      <div className="habit-row">
        {HABITS.map((h) => {
          const done = isDone(h, record)
          return (
            <motion.button
              key={h.id}
              className={`habit px-border tone-${h.tone} ${done ? 'done' : ''}`}
              onClick={() => tap(h)}
              whileTap={{ scale: 0.9 }}
            >
              {pops[h.id] && <XpPop key={pops[h.id].n} amount={pops[h.id].amount} />}
              <span className="habit-top">
                <span className="habit-icon">{h.icon}</span>
                <span className={`px-check ${done ? 'on' : ''}`}>{done ? '✓' : ''}</span>
              </span>
              <span className="habit-label">{h.label}</span>
              {h.kind === 'count' && (
                <>
                  <span className="glasses" aria-label={`${water} of ${PROFILE.waterGoal} glasses`}>
                    {Array.from({ length: PROFILE.waterGoal }, (_, i) => <i key={i} className={i < water ? 'on' : ''} />)}
                  </span>
                  <span className="habit-sub">{water}/{PROFILE.waterGoal} · tap +1</span>
                </>
              )}
              {h.kind === 'check' && <span className="habit-sub">{done ? 'done!' : 'tap when done'}</span>}
              {h.kind === 'weekly' && <span className="habit-sub">{weekCount(h, history)}/{h.weeklyGoal} this week</span>}
              <span className="week-dots">
                {lastSeven(h, history).map((on, j) => <i key={j} className={on ? 'on' : ''} />)}
              </span>
            </motion.button>
          )
        })}
      </div>
      {water > 0 && (
        <button className="link-btn" onClick={() => update('water', Math.max(water - 1, 0))}>undo a glass</button>
      )}
    </Win>
  )
}
