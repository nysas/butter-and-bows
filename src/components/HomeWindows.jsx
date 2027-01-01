import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sprite, Win } from './Pixel'
import { PROFILE, dayKey, useStored } from '../store'

function nextBirthday(birthdays) {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let best = null
  for (const b of birthdays) {
    const [, m, d] = b.date.split('-').map(Number)
    let when = new Date(today.getFullYear(), m - 1, d)
    if (when < today) when = new Date(today.getFullYear() + 1, m - 1, d)
    const days = Math.round((when - today) / 86_400_000)
    if (!best || days < best.days) best = { name: b.name, days }
  }
  return best
}

export function Stats({ water }) {
  const [birthdays] = useStored('birthdays', [])
  const [expenses] = useStored('expenses', [])
  const spent = expenses.filter((e) => e.date === dayKey()).reduce((sum, e) => sum + e.amount, 0)
  const bday = nextBirthday(birthdays)
  const waterPct = Math.min(Math.round((water / PROFILE.waterGoalMl) * 100), 100)

  return (
    <Win title="STATS" tone="blue" className="stats">
      <div className="stat-row">
        <div className="stat">
          <b>{waterPct}%</b>
          <span className="px-bar tone-blue"><span style={{ width: `${waterPct}%` }} /></span>
          <small>water</small>
        </div>
        <div className="stat">
          <b>{PROFILE.currency}{spent.toLocaleString()}</b>
          <small>spent today</small>
        </div>
        <div className="stat">
          <b>{bday ? (bday.days === 0 ? 'TODAY!' : `${bday.days}d`) : '🎂'}</b>
          <small>{bday ? `${bday.name}’s bday` : 'add birthdays'}</small>
        </div>
      </div>
    </Win>
  )
}

const LINES = {
  cat: ['purrrr ♥', 'you’re doing amazing', 'more water pls 💧', 'slayy queen 💅'],
  dog: ['woof! 🐾', 'so proud of you!', 'walk later? 🦴', 'best human ever'],
}

export function PetsCorner({ progress, sleepy }) {
  const [talk, setTalk] = useState(null)

  function poke(who) {
    const id = Date.now()
    const lines = LINES[who]
    setTalk({ who, id, text: lines[Math.floor(Math.random() * lines.length)] })
    setTimeout(() => setTalk((t) => (t?.id === id ? null : t)), 1800)
  }

  const status = sleepy
    ? 'Mochi & Bruno are sleepy… z z z'
    : progress >= 1 ? 'Mochi & Bruno are SO proud! 🎉'
      : progress >= 0.6 ? 'Mochi & Bruno are happy ♥'
        : 'Mochi & Bruno are cheering you on'

  return (
    <Win title="PETS' CORNER" tone="latte" className="pets">
      <div className="pet-stage">
        <AnimatePresence>
          {talk && (
            <motion.div
              key={talk.id}
              className={`speech px-border ${talk.who}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {talk.text}
            </motion.div>
          )}
        </AnimatePresence>
        {['cat', 'dog'].map((who) => (
          <button
            key={who}
            className={`pet-btn ${talk?.who === who ? 'bounce' : ''}`}
            onClick={() => poke(who)}
            aria-label={who === 'cat' ? 'Pet Mochi the cat' : 'Pet Bruno the dog'}
          >
            <Sprite name={who} scale={6} mood={sleepy && talk?.who !== who ? 'sleepy' : undefined} />
            <span className="pet-name">{who === 'cat' ? 'MOCHI' : 'BRUNO'}</span>
          </button>
        ))}
      </div>
      <p className="pet-status">{status}</p>
    </Win>
  )
}

export const PAGES = [
  { id: 'water', label: 'Water', icon: '💧', tone: 'blue' },
  { id: 'cryometer', label: 'Cryometer', icon: '🥹', tone: 'pink' },
  { id: 'work', label: 'Work hours', icon: '⏳', tone: 'latte' },
  { id: 'vision', label: 'Vision board', icon: '🌈', tone: 'butter' },
  { id: 'reminders', label: 'Reminders', icon: '🔔', tone: 'pink' },
  { id: 'todo', label: 'To-do', icon: '📝', tone: 'blue' },
  { id: 'meals', label: 'Meals', icon: '🍓', tone: 'butter' },
  { id: 'reading', label: 'Reading', icon: '📚', tone: 'latte' },
  { id: 'skincare', label: 'Skincare', icon: '🧴', tone: 'pink' },
  { id: 'exercise', label: 'Exercise', icon: '🏃‍♀️', tone: 'blue' },
  { id: 'expenses', label: 'Expenses', icon: '👛', tone: 'butter' },
  { id: 'birthdays', label: 'Birthdays', icon: '🎂', tone: 'pink' },
  { id: 'journal', label: 'Good things', icon: '💌', tone: 'latte' },
]

export function LevelSelect({ onOpen }) {
  const [toast, setToast] = useState(null)

  function open(page) {
    if (onOpen(page.id)) return
    const id = Date.now()
    setToast({ id, text: `${page.icon} ${page.label}: coming soon! We'll design it together.` })
    setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 2200)
  }

  return (
    <Win title="LEVEL SELECT" tone="pink" className="level-select" extra={<span className="px-pill">swipe →</span>}>
      <div className="levels">
        {PAGES.map((p, i) => (
          <motion.button
            key={p.id}
            className={`level-tile px-border tone-${p.tone}`}
            onClick={() => open(p)}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.88 }}
          >
            <span className="level-num">{String(i + 1).padStart(2, '0')}</span>
            <span className="level-icon">{p.icon}</span>
            <span className="level-label">{p.label}</span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.id} className="toast px-border" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </Win>
  )
}
