import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sprite, Win } from './Pixel'
import { dayKey, shiftDay } from '../store'
import { PMS_DAYS, cycleStatus, daysBetween, sortedPeriods } from '../period'

function fmt(key, opts = { day: 'numeric', month: 'short' }) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, opts)
}

/* ---------------- ring ---------------- */

function CycleRing({ status }) {
  const total = status ? Math.max(status.cycle, status.day) : 28
  const size = 260
  const radius = 108
  // Days actually bled this cycle: the logged length, or "so far" while it's ongoing.
  const bled = !status ? 0
    : status.last.end ? daysBetween(status.last.start, status.last.end) + 1
      : status.ongoing ? status.day : status.length
  const dots = Array.from({ length: total }, (_, i) => {
    const day = i + 1
    let kind = 'plain'
    if (status) {
      if (day <= bled) kind = 'period'
      else if (status.ongoing && day <= status.length) kind = 'predicted'
      else if (day > status.cycle) kind = 'late'
      else if (day > status.cycle - PMS_DAYS) kind = 'pms'
    }
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2
    return { day, kind, x: Math.cos(angle) * radius, y: Math.sin(angle) * radius }
  })

  let headline = 'HELLO'
  let sub = 'tap the button below to start'
  if (status) {
    headline = `DAY ${status.day}`
    if (status.phase === 'period') sub = `period day ${status.day} 🩸`
    else if (status.phase === 'late') sub = `late by ${-status.daysUntil} ${-status.daysUntil === 1 ? 'day' : 'days'}`
    else if (status.phase === 'pms') sub = status.daysUntil === 0 ? 'period expected today' : `PMS days 💜 period in ${status.daysUntil}`
    else sub = `period in ${status.daysUntil} days`
  }

  return (
    <div className="cycle-ring" style={{ width: size, height: size }}>
      {dots.map((d) => (
        <span
          key={d.day}
          className={`ring-dot ${d.kind} ${status && d.day === status.day ? 'today' : ''}`}
          style={{ transform: `translate(${d.x}px, ${d.y}px)` }}
          title={`day ${d.day}`}
        />
      ))}
      <div className="ring-center">
        <b>{headline}</b>
        {status && <small>of {status.cycle}</small>}
        <span>{sub}</span>
      </div>
    </div>
  )
}

/* ---------------- page ---------------- */

export default function PeriodPage({ onHome, periods, setPeriods }) {
  const status = cycleStatus(periods)
  const [startDay, setStartDay] = useState(dayKey())
  const [care, setCare] = useState(null)
  const today = dayKey()
  const history = sortedPeriods(periods).reverse()

  function start() {
    setPeriods((all) => [...all.filter((p) => p.start !== startDay), { id: Date.now(), start: startDay, end: null }])
    setCare(Date.now())
    setTimeout(() => setCare(null), 3500)
  }

  function end() {
    setPeriods((all) => all.map((p) => (p.id === status.last.id ? { ...p, end: today } : p)))
  }

  const dayChips = [['Today', today], ['Yesterday', shiftDay(today, -1)], ['2 days ago', shiftDay(today, -2)]]
  const picked = !dayChips.some(([, v]) => v === startDay)

  return (
    <div className="period-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">PERIOD</h1>
      </header>
      <div className="period-grid">
        <Win title="MY CYCLE" tone="pink" className="cycle-win" extra={status && <span className="px-pill">next ≈ {fmt(status.nextStart)}</span>}>
          <div className="cycle-stage">
            <CycleRing status={status} />
            <AnimatePresence>
              {care && (
                <motion.div key={care} className="care-note px-border" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <Sprite name="dog" scale={3} className="hop" /> Bruno brings you a hot water bag 🫖 rest up 💗
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="ring-legend">
            <span><i className="period" />period</span>
            <span><i className="predicted" />predicted</span>
            <span><i className="pms" />PMS</span>
          </div>

          {status?.ongoing ? (
            <div className="chip-row">
              <button className="px-btn" onClick={end}>MY PERIOD ENDED TODAY</button>
            </div>
          ) : (
            <>
              <div className="chip-row">
                {dayChips.map(([label, value]) => (
                  <button key={label} className={`px-chip ${startDay === value ? 'on' : ''}`} onClick={() => setStartDay(value)}>{label}</button>
                ))}
                <label className={`px-chip date-chip ${picked ? 'on' : ''}`}>
                  {picked ? fmt(startDay) : '📅 pick'}
                  <input type="date" value={startDay} max={today} onChange={(e) => e.target.value && setStartDay(e.target.value)} />
                </label>
              </div>
              <div className="chip-row">
                <button className="px-btn" onClick={start}>🩸 MY PERIOD STARTED</button>
              </div>
            </>
          )}
        </Win>

        <Win title="MY CYCLES" tone="latte" className="cycles-win">
          {status ? (
            <div className="cycle-facts">
              <div className="stat"><b>{status.cycle}</b><small>day cycle</small></div>
              <div className="stat"><b>{status.length}</b><small>day period</small></div>
            </div>
          ) : (
            <p className="empty">Starting with a 28-day cycle and a 5-day period. It learns from what you log 💗</p>
          )}
          {history.length > 0 && (
            <ul className="period-list">
              {history.map((p) => (
                <li key={p.id} className="period-item px-border">
                  <span>🩸 {fmt(p.start, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  <small>{p.end ? `${daysBetween(p.start, p.end) + 1} days` : 'ongoing'}</small>
                  <button className="del-btn" onClick={() => setPeriods((all) => all.filter((x) => x.id !== p.id))} aria-label="Delete this period">✕</button>
                </li>
              ))}
            </ul>
          )}
          <p className="notify-note" style={{ marginTop: 12 }}>predictions are estimates, not medical advice</p>
        </Win>
      </div>
    </div>
  )
}
