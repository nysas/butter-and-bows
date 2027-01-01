import { useState } from 'react'
import { motion } from 'framer-motion'
import { Win } from './Pixel'
import { XpPop } from './Effects'
import { XP } from '../game'
import { PROFILE, dayKey, shiftDay } from '../store'
import { DRINK_SIZES, addDrink, fmtMl, undoDrink, waterMl } from '../water'
import { homeKeyToTime, setRoutine } from '../skincare'
import { WEEKLY_GOAL, weekWorkouts } from '../exercise'

export const HABITS = [
  { id: 'water', label: 'Water', icon: '💧', tone: 'blue', kind: 'count' },
  { id: 'skinAM', label: 'Skincare AM', icon: '🧴', tone: 'butter', kind: 'check' },
  { id: 'skinPM', label: 'Skincare PM', icon: '🌙', tone: 'pink', kind: 'check' },
  { id: 'reading', label: 'Reading', icon: '📖', tone: 'latte', kind: 'check' },
  { id: 'exercise', label: 'Exercise', icon: '🏃‍♀️', tone: 'pink', kind: 'weekly', weeklyGoal: WEEKLY_GOAL },
]

export function isDone(habit, record = {}) {
  if (habit.kind === 'count') return waterMl(record) >= PROFILE.waterGoalMl
  return Boolean(record[habit.id])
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

  function drink(ml) {
    addDrink(setHistory, ml)
    pop('water', Math.round((ml / 250) * XP.per250ml))
  }

  function tap(habit) {
    const next = !record[habit.id]
    const time = homeKeyToTime(habit.id)
    if (time) setRoutine(setHistory, time, next)
    else if (habit.id === 'exercise' && !next) {
      // Unticking on Home also clears today's logged workouts.
      setHistory((h) => ({ ...h, [today]: { ...(h[today] || {}), exercise: false, workouts: [] } }))
    } else update(habit.id, next)
    if (next) pop(habit.id, XP.habit)
  }

  const doneCount = HABITS.filter((h) => isDone(h, record)).length
  const ml = waterMl(record)

  return (
    <Win title="TODAY'S HABITS" tone="pink" className="habits" extra={<span className="px-pill">{doneCount}/{HABITS.length} done</span>}>
      <div className="habit-row">
        {HABITS.map((h) => {
          const done = isDone(h, record)
          if (h.kind === 'count') {
            return (
              <div key={h.id} className={`habit px-border tone-${h.tone} ${done ? 'done' : ''}`}>
                {pops[h.id] && <XpPop key={pops[h.id].n} amount={pops[h.id].amount} />}
                <span className="habit-top">
                  <span className="habit-icon">{h.icon}</span>
                  <span className={`px-check ${done ? 'on' : ''}`}>{done ? '✓' : ''}</span>
                </span>
                <span className="habit-label">{h.label}</span>
                <span className="px-bar tone-blue mini-water"><span style={{ width: `${Math.min(ml / PROFILE.waterGoalMl, 1) * 100}%` }} /></span>
                <span className="habit-sub">{fmtMl(ml)} / {fmtMl(PROFILE.waterGoalMl)}</span>
                <span className="drink-btns">
                  {DRINK_SIZES.map((size) => (
                    <motion.button key={size} whileTap={{ scale: 0.85 }} onClick={() => drink(size)} aria-label={`Log ${size} ml`}>
                      +{size}
                    </motion.button>
                  ))}
                </span>
              </div>
            )
          }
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
              {h.kind === 'check' && <span className="habit-sub">{done ? 'done!' : 'tap when done'}</span>}
              {h.kind === 'weekly' && <span className="habit-sub">{weekWorkouts(history)}/{h.weeklyGoal} this week</span>}
              <span className="week-dots">
                {lastSeven(h, history).map((on, j) => <i key={j} className={on ? 'on' : ''} />)}
              </span>
            </motion.button>
          )
        })}
      </div>
      {ml > 0 && (
        <button className="link-btn" onClick={() => undoDrink(setHistory)}>undo last drink</button>
      )}
    </Win>
  )
}
