import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Portal, Sprite, Win } from './Pixel'
import { XpPop } from './Effects'
import { XP } from '../game'
import { dayKey } from '../store'
import { DURATIONS, WEEKLY_GOAL, WORKOUT, WORKOUTS, addWorkout, removeWorkout, weekDays, weekWorkouts, workoutCount, workoutsOn } from '../exercise'

function dayLabel(key, opts) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, opts)
}

/* ---------------- scene ---------------- */

function WorkoutScene({ history, setHistory }) {
  const [type, setType] = useState('walk')
  const [minutes, setMinutes] = useState(30)
  const [pop, setPop] = useState(0)
  const count = weekWorkouts(history)
  const stars = Math.max(WEEKLY_GOAL, count)

  function log() {
    addWorkout(setHistory, dayKey(), { type, minutes })
    setPop((p) => p + 1)
  }

  return (
    <Win title="WORKOUT" tone="pink" className="workout-win" extra={<span className="px-pill">{count}/{WEEKLY_GOAL} this week</span>}>
      <div className={`gym-scene px-border act-${type}`}>
        <span className="gym-cloud" style={{ top: 18 }} aria-hidden="true" />
        <span className="gym-cloud" style={{ top: 48, animationDelay: '-3s' }} aria-hidden="true" />
        {type === 'dance' && <span className="disco" aria-hidden="true">✦ ♪ ✦</span>}
        {(type === 'yoga' || type === 'pilates') && <span className="mat" aria-hidden="true" />}
        <div className="gym-girl"><Sprite name="girl" scale={4} /></div>
        <div className="gym-ground" />
      </div>

      <div className="week-stars" aria-label={`${count} of ${WEEKLY_GOAL} workouts this week`}>
        {Array.from({ length: stars }, (_, i) => (
          <motion.span key={i} className={i < count ? 'on' : ''} initial={false} animate={i < count ? { scale: [1, 1.4, 1] } : {}}>⭐</motion.span>
        ))}
      </div>
      <p className="stars-caption">
        {count >= WEEKLY_GOAL ? `goal reached this week! slayy 💅${count > WEEKLY_GOAL ? ` (+${count - WEEKLY_GOAL} extra)` : ''}` : `${WEEKLY_GOAL - count} more to hit your goal`}
      </p>

      <div className="chip-row">
        {WORKOUTS.map((w) => (
          <button key={w.id} className={`px-chip ${type === w.id ? 'on' : ''}`} onClick={() => setType(w.id)}>{w.icon} {w.label}</button>
        ))}
      </div>
      <div className="chip-row">
        {DURATIONS.map((m) => (
          <button key={m} className={`px-chip ${minutes === m ? 'on' : ''}`} onClick={() => setMinutes(m)}>{m} min</button>
        ))}
      </div>
      <div className="chip-row log-row">
        {pop > 0 && <XpPop key={pop} amount={XP.habit} />}
        <motion.button className="px-btn" whileTap={{ scale: 0.9 }} onClick={log}>LOG {WORKOUT[type].label} · {minutes} MIN</motion.button>
      </div>
    </Win>
  )
}

/* ---------------- sticker calendar ---------------- */

function DayPicker({ day, onAdd, onClose }) {
  const [type, setType] = useState('walk')
  const [minutes, setMinutes] = useState(30)
  return (
    <Portal>
      <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.div className="modal px-border" initial={{ scale: 0.85 }} animate={{ scale: 1 }} exit={{ scale: 0.85, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
          <p className="modal-title">{dayLabel(day, { weekday: 'long' }).toUpperCase()}</p>
          <p>Add a workout you did</p>
          <div className="chip-row">
            {WORKOUTS.map((w) => <button key={w.id} className={`px-chip ${type === w.id ? 'on' : ''}`} onClick={() => setType(w.id)}>{w.icon} {w.label}</button>)}
          </div>
          <div className="chip-row">
            {DURATIONS.map((m) => <button key={m} className={`px-chip ${minutes === m ? 'on' : ''}`} onClick={() => setMinutes(m)}>{m} min</button>)}
          </div>
          <div className="chip-row">
            <button className="link-btn" onClick={onClose}>cancel</button>
            <button className="px-btn" onClick={() => onAdd({ type, minutes })}>ADD STICKER</button>
          </div>
        </motion.div>
      </motion.div>
    </Portal>
  )
}

function StickerCalendar({ history, setHistory }) {
  const [picking, setPicking] = useState(null)
  const today = dayKey()
  const now = new Date()
  const monthDays = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const lead = (new Date(now.getFullYear(), now.getMonth(), 1).getDay() + 6) % 7
  const monthKey = today.slice(0, 7)

  return (
    <Win title="STICKER CALENDAR" tone="butter" className="sticker-cal">
      <p className="sticker-hint">tap a day to add a sticker · tap a sticker to remove it</p>
      <div className="sticker-week">
        {weekDays().map((d) => {
          const list = workoutsOn(history[d])
          const future = d > today
          const homeTickOnly = !list.length && history[d]?.exercise
          return (
            <div key={d} className={`sticker-day px-border ${list.length || homeTickOnly ? 'on' : ''} ${d === today ? 'today' : ''} ${future ? 'future' : ''}`}>
              <span className="sd-name">{dayLabel(d, { weekday: 'narrow' })}</span>
              <div className="sd-stickers">
                {list.map((w) => (
                  <motion.button
                    key={w.id}
                    className="sticker"
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    onClick={() => removeWorkout(setHistory, d, w.id)}
                    title={`${WORKOUT[w.type]?.label} ${w.minutes} min: tap to remove`}
                  >
                    {WORKOUT[w.type]?.icon}
                    <small>{w.minutes}m</small>
                  </motion.button>
                ))}
                {homeTickOnly && <span className="sticker">⭐<small>done</small></span>}
              </div>
              {!future && <button className="sd-add" onClick={() => setPicking(d)} aria-label={`Add workout on ${dayLabel(d, { weekday: 'long' })}`}>+</button>}
            </div>
          )
        })}
      </div>

      <p className="sticker-month-title">{now.toLocaleDateString(undefined, { month: 'long' }).toUpperCase()}</p>
      <div className="sticker-month">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} className="cal-dow">{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />)}
        {Array.from({ length: monthDays }, (_, i) => {
          const d = `${monthKey}-${String(i + 1).padStart(2, '0')}`
          const n = workoutCount(history[d])
          return <i key={d} className={`${n ? 'on' : ''} ${d === today ? 'today' : ''}`} title={n ? `${n} workout${n > 1 ? 's' : ''}` : ''}>{n ? WORKOUT[workoutsOn(history[d])[0]?.type]?.icon || '⭐' : i + 1}</i>
        })}
      </div>

      <AnimatePresence>
        {picking && (
          <DayPicker
            day={picking}
            onAdd={(w) => { addWorkout(setHistory, picking, w); setPicking(null) }}
            onClose={() => setPicking(null)}
          />
        )}
      </AnimatePresence>
    </Win>
  )
}

/* ---------------- page ---------------- */

export default function ExercisePage({ onHome, history, setHistory }) {
  return (
    <div className="exercise-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">EXERCISE</h1>
      </header>
      <div className="exercise-grid">
        <WorkoutScene history={history} setHistory={setHistory} />
        <StickerCalendar history={history} setHistory={setHistory} />
      </div>
    </div>
  )
}
