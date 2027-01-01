import { useState } from 'react'
import { motion } from 'framer-motion'
import { Avatar } from './BirthdaysPage'
import { XpPop } from './Effects'
import { WISH_XP, markWished, nextOccurrence, todayAndTomorrow, turningAge, wishedFor } from '../birthdays'

// Home reminder: birthdays today (with a wish button) and tomorrow.
export default function BirthdayBanner({ birthdays, setBirthdays, onOpen }) {
  const { today, tomorrow } = todayAndTomorrow(birthdays)
  const [pop, setPop] = useState(null)
  if (!today.length && !tomorrow.length) return null

  const year = new Date().getFullYear()

  function wish(p) {
    const on = !wishedFor(p, year)
    markWished(setBirthdays, p, year, on)
    if (on) setPop({ id: p.id, n: Date.now() })
  }

  return (
    <motion.section className="bday-banner px-border" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
      {today.map((p) => {
        const age = turningAge(p, nextOccurrence(p).year)
        const wished = wishedFor(p, year)
        return (
          <div key={p.id} className="banner-row">
            {pop?.id === p.id && <XpPop key={pop.n} amount={WISH_XP} />}
            <span className="party">🎉</span>
            <Avatar person={p} size={32} />
            <span className="banner-text">
              It&apos;s <b>{p.name}</b>&apos;s birthday{age != null ? ` (${age})` : ''}!
            </span>
            <button className={`wish-btn ${wished ? 'on' : ''}`} onClick={() => wish(p)}>
              {wished ? 'wished ✓' : 'wish them!'}
            </button>
          </div>
        )
      })}
      {tomorrow.map((p) => (
        <button key={p.id} className="banner-row banner-tomorrow" onClick={onOpen}>
          <span>🎂</span>
          <Avatar person={p} size={28} />
          <span className="banner-text"><b>{p.name}</b>&apos;s birthday is tomorrow</span>
        </button>
      ))}
    </motion.section>
  )
}
