import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sprite, Win } from './Pixel'
import { XpPop } from './Effects'
import { XP } from '../game'
import { dayKey } from '../store'
import { HAIR_OIL_PER_WEEK, ROUTINES, hairOilThisWeek, lastHairOil, stepsDone, toggleStep } from '../skincare'

const EFFECT_BITS = {
  foam: ['🫧', '🫧', '🫧', '🫧'],
  drops: ['💧', '💧', '💧'],
  sparkle: ['✨', '✦', '✨', '✦'],
  glow: ['💗', '✨', '💗'],
  sun: ['☀️', '✦', '☀️'],
  lips: ['💋', '💗', '💋'],
}

function Mirror({ effect, allDone, time }) {
  return (
    <div className={`mirror-frame ${time}`}>
      <div className="mirror">
        <span className="mirror-shine" aria-hidden="true" />
        <div className={`mirror-girl ${effect ? 'using' : ''}`}><Sprite name="girl" scale={7} /></div>
        <AnimatePresence>
          {effect && (
            <motion.div key={effect.n} className="mirror-effect" initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {EFFECT_BITS[effect.type].map((b, i) => (
                <span key={i} style={{ left: `${20 + i * 18}%`, animationDelay: `${i * 0.12}s` }}>{b}</span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        {allDone && <div className="mirror-glow" aria-hidden="true">✦ ✧ ✦</div>}
      </div>
    </div>
  )
}

function Bottle({ step, used, onUse }) {
  return (
    <motion.button
      className={`bottle-btn ${used ? 'used' : ''}`}
      onClick={onUse}
      whileTap={{ scale: 0.85, rotate: -8 }}
      whileHover={{ y: -4 }}
      aria-pressed={used}
    >
      <span className="bottle-cap" />
      <span className="bottle-body" style={{ background: step.color }}>
        <span className="bottle-icon">{step.icon}</span>
        {used && <span className="bottle-check">✓</span>}
      </span>
      <span className="bottle-name">{step.name}</span>
    </motion.button>
  )
}

function HairOil({ history, setHistory }) {
  const today = dayKey()
  const doneToday = Boolean(history[today]?.hairOil)
  const count = hairOilThisWeek(history)
  const last = lastHairOil(history)
  let lastLabel = 'not yet'
  if (last === today) lastLabel = 'today'
  else if (last) {
    const [y, m, d] = last.split('-').map(Number)
    lastLabel = new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
  }

  function toggle() {
    setHistory((h) => ({ ...h, [today]: { ...(h[today] || {}), hairOil: !doneToday } }))
  }

  return (
    <Win title="HAIR OIL" tone="latte" className="hair-oil" extra={<span className="px-pill">{Math.min(count, HAIR_OIL_PER_WEEK)}/{HAIR_OIL_PER_WEEK} this week</span>}>
      <div className="oil-body">
        <div className={`oil-bottle ${count >= HAIR_OIL_PER_WEEK ? 'full' : ''}`} aria-hidden="true">
          <span className="oil-dropper" />
          <span className="oil-glass"><span className="oil-liquid" /></span>
        </div>
        <div className="oil-text">
          <p>{count >= HAIR_OIL_PER_WEEK ? 'Done for this week! Shiny hair 💆‍♀️' : 'Once a week. Treat your hair 💆‍♀️'}</p>
          <p className="oil-last">last oiled: {lastLabel}</p>
          <button className={`px-btn small ${doneToday ? 'ghost' : ''}`} onClick={toggle}>
            {doneToday ? 'oiled today ✓' : 'I OILED TODAY'}
          </button>
        </div>
      </div>
    </Win>
  )
}

export default function SkincarePage({ onHome, history, setHistory }) {
  const [time, setTime] = useState(() => (new Date().getHours() < 15 ? 'am' : 'pm'))
  const [effect, setEffect] = useState(null)
  const [pop, setPop] = useState(0)
  const record = history[dayKey()] || {}
  const steps = ROUTINES[time]
  const done = stepsDone(record, time)
  const doneCount = steps.filter((s) => done[s.id]).length
  const allDone = doneCount === steps.length

  function use(step) {
    const willUse = !done[step.id]
    toggleStep(setHistory, time, step.id)
    if (!willUse) return
    setEffect({ type: step.effect, n: Date.now(), name: step.name })
    setTimeout(() => setEffect((e) => (e?.name === step.name ? null : e)), 1400)
    if (doneCount + 1 === steps.length) setPop((p) => p + 1)
  }

  return (
    <div className="skin-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">SKINCARE</h1>
      </header>

      <div className="skin-grid">
        <Win title="VANITY" tone="pink" className="vanity" extra={<span className="px-pill">{doneCount}/{steps.length} done</span>}>
          <div className="time-tabs" role="tablist">
            {[['am', '☀️ MORNING'], ['pm', '🌙 NIGHT']].map(([id, label]) => (
              <button key={id} role="tab" aria-selected={time === id} className={`px-chip ${time === id ? 'on' : ''}`} onClick={() => setTime(id)}>
                {label}
                {ROUTINES[id].every((s) => stepsDone(record, id)[s.id]) && ' ✓'}
              </button>
            ))}
          </div>

          <div className="vanity-stage">
            {pop > 0 && <XpPop key={pop} amount={XP.habit} />}
            <Mirror effect={effect} allDone={allDone} time={time} />
            <p className="mirror-caption">
              {effect ? `${effect.name} ✓` : allDone ? `${time === 'am' ? 'Morning' : 'Night'} routine done. glowing! ✨` : 'Tap a bottle when you use it'}
            </p>
          </div>

          <div className="vanity-shelf">
            <div className="bottle-row">
              {steps.map((s) => <Bottle key={`${time}-${s.id}`} step={s} used={Boolean(done[s.id])} onUse={() => use(s)} />)}
            </div>
            <div className="shelf-plank" />
          </div>
        </Win>

        <HairOil history={history} setHistory={setHistory} />
      </div>
    </div>
  )
}
