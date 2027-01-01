import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Cat, Dog } from './Characters'
import { PROFILE, dayKey, useStored } from '../store'

const CAT_LINES = ['purrrr 💗', 'you’re doing amazing', 'more water pls 💧', 'nap time soon?']
const DOG_LINES = ['woof! 🐾', 'so proud of you!', 'walk later? 🦴', 'best human ever']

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

export default function PetCompanion({ progress, water }) {
  const [birthdays] = useStored('birthdays', [])
  const [expenses] = useStored('expenses', [])
  const [talk, setTalk] = useState(null)

  const hour = new Date().getHours()
  const baseMood = hour >= 22 || hour < 6 ? 'sleepy' : progress >= 0.6 ? 'happy' : 'calm'
  const catMood = talk?.who === 'cat' ? 'excited' : baseMood
  const dogMood = talk?.who === 'dog' ? 'excited' : baseMood

  function poke(who) {
    const lines = who === 'cat' ? CAT_LINES : DOG_LINES
    const id = Date.now()
    setTalk({ who, id, text: lines[Math.floor(Math.random() * lines.length)] })
    setTimeout(() => setTalk((t) => (t?.id === id ? null : t)), 1800)
  }

  const spentToday = expenses
    .filter((e) => e.date === dayKey())
    .reduce((sum, e) => sum + e.amount, 0)
  const bday = nextBirthday(birthdays)
  const waterPct = Math.min(Math.round((water / PROFILE.waterGoal) * 100), 100)

  const status =
    baseMood === 'sleepy' ? 'Mochi & Biscuit are sleepy… 💤'
      : progress >= 1 ? 'Mochi & Biscuit are SO proud! 🎉'
      : progress >= 0.6 ? 'Mochi & Biscuit are happy 💕'
      : 'Mochi & Biscuit are cheering you on'

  return (
    <section className="card pets leopard-edge">
      <div className="pet-stage">
        <AnimatePresence>
          {talk && (
            <motion.div
              key={talk.id}
              className={`speech ${talk.who}`}
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {talk.text}
            </motion.div>
          )}
        </AnimatePresence>
        <button className="pet-btn" onClick={() => poke('cat')} aria-label="Pet Mochi the cat">
          <Cat mood={catMood} />
          <span className="pet-name">Mochi</span>
        </button>
        <button className="pet-btn" onClick={() => poke('dog')} aria-label="Pet Biscuit the dog">
          <Dog mood={dogMood} />
          <span className="pet-name">Biscuit</span>
        </button>
        {baseMood === 'sleepy' && <span className="zzz" aria-hidden="true">z z z</span>}
      </div>
      <p className="pet-status">{status}</p>

      <div className="snapshot">
        <div className="snap tone-blue">
          <span className="snap-ring" style={{ '--p': waterPct }}><b>{waterPct}%</b></span>
          <span>water</span>
        </div>
        <div className="snap tone-butter">
          <b>{PROFILE.currency}{spentToday.toLocaleString()}</b>
          <span>spent today</span>
        </div>
        <div className="snap tone-pink">
          {bday ? (
            <>
              <b>{bday.days === 0 ? 'today! 🎉' : `${bday.days}d`}</b>
              <span>{bday.name}’s bday</span>
            </>
          ) : (
            <>
              <b>🎂</b>
              <span>add birthdays</span>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
