import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sprite, Win } from './Pixel'

const MOOD_COLORS = { '🥰': '#ee8aa5', '😊': '#fbeaa8', '😌': '#cfe4f7', '🥲': '#e6cdb4', '😴': '#d9c6ee' }
const PER_ROW = 7
const MAX_STARS = 91

function fmt(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })
}

export default function GoodThingsPage({ onHome, journal }) {
  const entries = Object.entries(journal)
    .filter(([, e]) => e?.text)
    .map(([date, e]) => ({ date, ...e }))
    .sort((a, b) => a.date.localeCompare(b.date))
  const stars = entries.slice(-MAX_STARS)
  const [shaking, setShaking] = useState(0)
  const [shown, setShown] = useState(null)

  function shake() {
    if (!entries.length) return
    setShaking((n) => n + 1)
    setShown(null)
    const pick = entries[Math.floor(Math.random() * entries.length)]
    setTimeout(() => setShown(pick), 700)
  }

  return (
    <div className="good-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">GOOD THINGS</h1>
      </header>
      <Win title="MEMORY JAR" tone="butter" className="memory-win" extra={<span className="px-pill">{entries.length} good {entries.length === 1 ? 'thing' : 'things'}</span>}>
        <div className="memory-stage">
          <motion.button
            key={shaking}
            className="memory-jar-wrap"
            onClick={shake}
            animate={shaking ? { rotate: [0, -12, 12, -10, 10, -6, 0] } : {}}
            transition={{ duration: 0.7 }}
            aria-label="Shake the jar for a random memory"
          >
            <span className="memory-lid" />
            <span className="memory-jar px-border">
              {stars.map((e, i) => (
                <span
                  key={e.date}
                  className="paper-star"
                  style={{
                    left: `${6 + (i % PER_ROW) * 13.2}%`,
                    bottom: 6 + Math.floor(i / PER_ROW) * 19,
                    background: MOOD_COLORS[e.mood] || '#f9c9d6',
                    transform: `rotate(${((i * 37) % 60) - 30}deg)`,
                  }}
                />
              ))}
            </span>
          </motion.button>

          <AnimatePresence mode="wait">
            {shown ? (
              <motion.div
                key={shown.date + shaking}
                className="memory-card px-border"
                initial={{ opacity: 0, y: 40, scale: 0.6, rotate: -8 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: -2 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ type: 'spring', stiffness: 220, damping: 14 }}
              >
                <span className="memory-date">{fmt(shown.date)} {shown.mood || ''}</span>
                <p>“{shown.text}”</p>
              </motion.div>
            ) : (
              <motion.div key="hint" className="memory-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {entries.length ? (
                  <>
                    <Sprite name="girl" scale={3} className="hop" />
                    <p>Tap the jar to shake out a happy memory ✨</p>
                  </>
                ) : (
                  <>
                    <Sprite name="cat" scale={4} className="hop" />
                    <p>Your jar is empty. Save your first good thing on Home 💌</p>
                    <button className="px-btn small" onClick={onHome}>GO TO HOME</button>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {entries.length > 0 && (
          <div className="chip-row">
            <button className="px-btn" onClick={shake}>🫙 SHAKE THE JAR</button>
          </div>
        )}
        {entries.length > MAX_STARS && <p className="notify-note" style={{ textAlign: 'center', marginTop: 8 }}>the jar shows your latest {MAX_STARS} stars, and shaking picks from all {entries.length}</p>}
      </Win>
    </div>
  )
}
