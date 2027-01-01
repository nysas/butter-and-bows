import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sprite, Win } from './Pixel'
import { Fireworks, XpPop } from './Effects'
import { XP } from '../game'
import { PROFILE, dayKey, shiftDay, useStored } from '../store'
import { DRINK_SIZES, addDrink, fmtMl, hitGoal, undoDrink, waterMl, waterStreak } from '../water'

const CUP_ICON = { 100: '🥛', 250: '🥤', 500: '🍶' }
const ICE = [
  { left: 18, top: 0 },
  { left: 52, top: 14 },
  { left: 34, top: 30 },
]

function Jar({ ml, pouring }) {
  const pct = Math.min(ml / PROFILE.waterGoalMl, 1) * 100
  return (
    <div className="jar-stage">
      <div className="jar-lid" />
      <span className="jar-straw" aria-hidden="true" />
      <div className="jar px-border" role="img" aria-label={`Jar ${Math.round(pct)}% full`}>
        <div className="jar-marks" aria-hidden="true">
          {[3, 2, 1].map((l) => <span key={l} style={{ bottom: `${(l / 3) * 100 - 9}%` }}>{l}L</span>)}
        </div>
        <div className="jar-water" style={{ height: `${pct}%` }}>
          <span className="jar-wave" />
          {pct > 8 && ICE.map((c, i) => (
            <span key={i} className="ice" style={{ left: `${c.left}%`, top: c.top, animationDelay: `${i * 0.4}s` }} />
          ))}
          {pouring > 0 && [0, 1, 2].map((i) => (
            <span key={`${pouring}-${i}`} className="jar-bubble" style={{ left: `${30 + i * 18}%`, animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
        <div className="boba-row" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 0.2}s` }} />)}
        </div>
      </div>
    </div>
  )
}

function StreakWindow({ history }) {
  const streak = waterStreak(history)
  const days = Array.from({ length: 7 }, (_, i) => shiftDay(dayKey(), i - 6))
  return (
    <Win title="WATER STREAK" tone="butter" className="water-streak">
      <p className="streak-big"><b>{streak}</b> {streak === 1 ? 'day' : 'days'} in a row at {fmtMl(PROFILE.waterGoalMl)} 🔥</p>
      <div className="streak-days">
        {days.map((d) => {
          const [y, m, dd] = d.split('-').map(Number)
          const label = new Date(y, m - 1, dd).toLocaleDateString(undefined, { weekday: 'narrow' })
          return (
            <div key={d} className={`streak-day ${hitGoal(history[d]) ? 'on' : ''} ${d === dayKey() ? 'today' : ''}`}>
              <i>{hitGoal(history[d]) ? '💧' : ''}</i>
              <span>{label}</span>
            </div>
          )
        })}
      </div>
    </Win>
  )
}

export default function WaterPage({ onHome, history, setHistory }) {
  const record = history[dayKey()] || {}
  const ml = waterMl(record)
  const [pouring, setPouring] = useState(0)
  const [pop, setPop] = useState(null)
  const [partyDay, setPartyDay] = useStored('waterPartyDay', '')
  const [party, setParty] = useState(false)
  const pourTimer = useRef()

  // Party once per day, the moment the goal is first reached.
  useEffect(() => {
    if (ml >= PROFILE.waterGoalMl && partyDay !== dayKey()) {
      setPartyDay(dayKey())
      setParty(true)
    }
  }, [ml, partyDay, setPartyDay])

  useEffect(() => {
    if (!party) return
    const t = setTimeout(() => setParty(false), 4500)
    return () => clearTimeout(t)
  }, [party])

  useEffect(() => () => clearTimeout(pourTimer.current), [])

  function drink(size) {
    addDrink(setHistory, size)
    setPop({ n: Date.now(), xp: Math.round((size / 250) * XP.per250ml) })
    setPouring(Date.now())
    clearTimeout(pourTimer.current)
    pourTimer.current = setTimeout(() => setPouring(0), 900)
  }

  const left = Math.max(PROFILE.waterGoalMl - ml, 0)

  return (
    <div className="water-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">WATER</h1>
      </header>

      <div className="water-grid">
        <Win title="MY JAR" tone="blue" className="jar-win" extra={<span className="px-pill">goal {fmtMl(PROFILE.waterGoalMl)}</span>}>
          <div className="jar-amount">
            {pop && <XpPop key={pop.n} amount={pop.xp} />}
            <b>{fmtMl(ml)}</b>
            <span>{left ? `${fmtMl(left)} to go` : 'goal reached! hydrated queen 💅'}</span>
          </div>
          <Jar ml={ml} pouring={pouring} />
          <div className="cup-row">
            {DRINK_SIZES.map((size) => (
              <motion.button
                key={size}
                className="cup-btn px-border"
                onClick={() => drink(size)}
                whileTap={{ scale: 0.88, rotate: -6 }}
                whileHover={{ y: -3 }}
              >
                <span className="cup-icon">{CUP_ICON[size]}</span>
                <span className="cup-size">+{size} ml</span>
              </motion.button>
            ))}
          </div>
          {ml > 0 && <button className="link-btn undo-drink" onClick={() => undoDrink(setHistory)}>undo last drink</button>}
        </Win>

        <StreakWindow history={history} />
      </div>

      <AnimatePresence>
        {party && (
          <motion.div className="level-up" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setParty(false)}>
            <Fireworks />
            <motion.div className="level-up-card px-border" initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
              <p>{fmtMl(PROFILE.waterGoalMl).toUpperCase()}!</p>
              <div className="party-pets">
                <Sprite name="cat" scale={5} className="dance" />
                <Sprite name="girl" scale={4} className="dance" />
                <Sprite name="dog" scale={5} className="dance" />
              </div>
              <span>goal reached. hydrated queen 💅</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
