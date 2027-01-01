import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sprite, Win } from './Pixel'
import { XpPop } from './Effects'
import { playJingle } from '../sound'
import { dayKey, shiftDay, useStored } from '../store'

const FOCUS_CHOICES = [15, 25, 45, 60]
const BREAK_CHOICES = [5, 10, 15]
const XP_CHOICES = [10, 25, 50, 100]
const PRIORITIES = ['low', 'med', 'high']
const PRIORITY_RANK = { high: 0, med: 1, low: 2 }
const IDLE = { phase: 'idle' }

function endOfWeek() {
  return shiftDay(dayKey(), (7 - new Date().getDay()) % 7)
}

function dueLabel(due) {
  if (!due) return 'no date'
  const today = dayKey()
  if (due === today) return 'today'
  if (due === shiftDay(today, 1)) return 'tomorrow'
  if (due < today) return 'overdue!'
  const [y, m, d] = due.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
}

function fmtClock(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

function fmtHours(minutes) {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  return h ? `${h}h ${m}m` : `${m}m`
}

/* ---------------- quest board ---------------- */

function NewQuest({ onAdd, onCancel }) {
  const [name, setName] = useState('')
  const [due, setDue] = useState(dayKey())
  const [priority, setPriority] = useState('med')
  const [xp, setXp] = useState(25)
  const dueChips = [
    ['Today', dayKey()],
    ['Tomorrow', shiftDay(dayKey(), 1)],
    ['This week', endOfWeek()],
  ]
  const picked = !dueChips.some(([, v]) => v === due)

  return (
    <motion.form
      className="new-quest px-border"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={(e) => {
        e.preventDefault()
        if (name.trim()) onAdd({ name: name.trim(), due, priority, xp })
      }}
    >
      <input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="What's the quest?" />
      <div className="nq-row">
        <span className="nq-label">DUE</span>
        {dueChips.map(([label, value]) => (
          <button type="button" key={label} className={`px-chip ${due === value ? 'on' : ''}`} onClick={() => setDue(value)}>{label}</button>
        ))}
        <label className={`px-chip date-chip ${picked ? 'on' : ''}`}>
          {picked ? dueLabel(due) : '📅 pick'}
          <input type="date" value={due} onChange={(e) => e.target.value && setDue(e.target.value)} />
        </label>
      </div>
      <div className="nq-row">
        <span className="nq-label">PRIORITY</span>
        {PRIORITIES.map((p) => (
          <button type="button" key={p} className={`px-chip pri-${p} ${priority === p ? 'on' : ''}`} onClick={() => setPriority(p)}>{p.toUpperCase()}</button>
        ))}
      </div>
      <div className="nq-row">
        <span className="nq-label">XP</span>
        {XP_CHOICES.map((n) => (
          <button type="button" key={n} className={`px-chip ${xp === n ? 'on' : ''}`} onClick={() => setXp(n)}>+{n}</button>
        ))}
      </div>
      <div className="nq-actions">
        <button type="button" className="link-btn" onClick={onCancel}>cancel</button>
        <button type="submit" className="px-btn" disabled={!name.trim()}>ADD QUEST</button>
      </div>
    </motion.form>
  )
}

function QuestBoard({ quests, setQuests, activeId, onStart }) {
  const [adding, setAdding] = useState(false)
  const [showDone, setShowDone] = useState(false)
  const [pop, setPop] = useState(null)

  const open = quests
    .filter((q) => !q.done)
    .sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority])
  const done = quests.filter((q) => q.done).sort((a, b) => (b.doneOn || '').localeCompare(a.doneOn || ''))

  function add(q) {
    setQuests((all) => [...all, { ...q, id: Date.now(), done: false, rounds: 0 }])
    setAdding(false)
  }

  function toggle(q) {
    const nowDone = !q.done
    setQuests((all) => all.map((x) => (x.id === q.id ? { ...x, done: nowDone, doneOn: nowDone ? dayKey() : null } : x)))
    if (nowDone) {
      setPop({ id: q.id, n: Date.now(), xp: q.xp })
      playJingle()
    }
  }

  function remove(q) {
    setQuests((all) => all.filter((x) => x.id !== q.id))
  }

  return (
    <Win
      title="QUEST BOARD"
      tone="butter"
      className="quest-board"
      extra={!adding && <button className="px-btn small" onClick={() => setAdding(true)}>+ NEW</button>}
    >
      <AnimatePresence>{adding && <NewQuest onAdd={add} onCancel={() => setAdding(false)} />}</AnimatePresence>

      {open.length === 0 && !adding && (
        <p className="empty">No quests yet. Tap <b>+ NEW</b> to add your internship tasks ✨</p>
      )}

      <ul className="quests">
        <AnimatePresence initial={false}>
          {open.map((q) => (
            <motion.li
              key={q.id}
              layout
              className={`quest px-border ${activeId === q.id ? 'active' : ''}`}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30, transition: { duration: 0.25 } }}
            >
              {pop?.id === q.id && <XpPop key={pop.n} amount={pop.xp} />}
              <button className="px-check-btn" onClick={() => toggle(q)} aria-label={`Mark ${q.name} done`} />
              <div className="quest-main">
                <span className="quest-name">{q.name}</span>
                <span className="quest-meta">
                  <span className={overdueClass(q)}>{dueLabel(q.due)}</span>
                  <span className={`pri-tag pri-${q.priority}`}>{q.priority.toUpperCase()}</span>
                  <span>+{q.xp} XP</span>
                  {q.rounds > 0 && <span>{'🍅'.repeat(Math.min(q.rounds, 6))}{q.rounds > 6 ? `×${q.rounds}` : ''}</span>}
                </span>
              </div>
              <button className="play-btn" onClick={() => onStart(q.id)} aria-label={`Focus on ${q.name}`}>
                {activeId === q.id ? '●' : '▶'}
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {done.length > 0 && (
        <div className="done-list">
          <button className="link-btn" onClick={() => setShowDone((s) => !s)}>
            {showDone ? '▾' : '▸'} completed ({done.length})
          </button>
          {showDone && (
            <ul className="quests">
              {done.map((q) => (
                <li key={q.id} className="quest done px-border">
                  {pop?.id === q.id && <XpPop key={pop.n} amount={pop.xp} />}
                  <button className="px-check-btn on" onClick={() => toggle(q)} aria-label={`Mark ${q.name} not done`}>✓</button>
                  <div className="quest-main">
                    <span className="quest-name">{q.name}</span>
                    <span className="quest-meta"><span>+{q.xp} XP earned</span>{q.rounds > 0 && <span>{q.rounds} 🍅</span>}</span>
                  </div>
                  <button className="del-btn" onClick={() => remove(q)} aria-label={`Delete ${q.name}`}>✕</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Win>
  )
}

function overdueClass(q) {
  return q.due && q.due < dayKey() ? 'overdue' : ''
}

/* ---------------- focus desk ---------------- */

const BREAK_IDEAS = [
  { id: 'water', text: 'Drink some water 💧', action: 'log a glass' },
  { id: 'eyes', text: 'Rest your eyes 👀 look at something far away for 20 seconds' },
  { id: 'snack', text: 'Grab a snack or take a little walk 🍓' },
]

function FocusDesk({ timer, setTimer, quests, focusMins, setFocusMins, onLogGlass }) {
  const [now, setNow] = useState(Date.now())
  const [idea] = useState(() => BREAK_IDEAS[Math.floor(Math.random() * BREAK_IDEAS.length)])
  const [glassLogged, setGlassLogged] = useState(false)

  useEffect(() => {
    if (timer.phase === 'idle' || timer.phase === 'choose-break' || timer.pausedLeft != null) return
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [timer])

  const left = timer.pausedLeft ?? (timer.endsAt ? timer.endsAt - now : 0)
  const quest = quests.find((q) => q.id === timer.questId)
  const total = (timer.minutes || focusMins) * 60_000
  const progress = timer.phase === 'idle' ? 0 : 1 - left / total
  const segments = 10

  function pause() {
    setTimer((t) => ({ ...t, pausedLeft: t.endsAt - Date.now() }))
  }

  function resume() {
    setTimer((t) => ({ ...t, endsAt: Date.now() + t.pausedLeft, pausedLeft: null }))
  }

  const focusing = timer.phase === 'focus'
  const onBreak = timer.phase === 'break'

  return (
    <Win title="FOCUS DESK" tone="pink" className="focus-desk" extra={<span className="px-pill">{focusing ? 'FOCUS' : onBreak ? 'BREAK' : 'READY'}</span>}>
      <div className={`desk-scene px-border phase-${timer.phase} ${timer.pausedLeft != null ? 'paused' : ''}`}>
        <span className="px-cloud small" style={{ top: 14, left: '8%' }} aria-hidden="true" />
        <div className="desk-girl"><Sprite name="girl" scale={4} /></div>
        <div className="desk-laptop" aria-hidden="true"><span /></div>
        <div className="desk-cat"><Sprite name="cat" scale={3} mood={focusing ? 'sleepy' : undefined} /></div>
        {focusing && <span className="desk-zzz" aria-hidden="true">z z</span>}
        {onBreak && <span className="desk-bubble px-border">stretch time! 🙆‍♀️</span>}
        <div className="desk-floor" />
      </div>

      <div className="clock">{timer.phase === 'idle' ? `${String(focusMins).padStart(2, '0')}:00` : fmtClock(left)}</div>
      <div className="seg-bar" aria-hidden="true">
        {Array.from({ length: segments }, (_, i) => <i key={i} className={i < Math.floor(progress * segments) ? 'on' : ''} />)}
      </div>
      <p className="now-on">
        {focusing
          ? `▶ ${quest ? quest.name : 'free focus'}`
          : onBreak ? idea.text
            : timer.phase === 'choose-break' ? 'Round done! Pick a break ☕'
              : 'Pick a length, then tap ▶ on a quest'}
      </p>

      {onBreak && idea.id === 'water' && (
        <button
          className="px-btn small water-btn"
          disabled={glassLogged}
          onClick={() => { onLogGlass(); setGlassLogged(true) }}
        >
          {glassLogged ? 'glass logged ✓' : '💧 log a glass'}
        </button>
      )}

      {timer.phase === 'idle' ? (
        <>
          <div className="chip-row">
            {FOCUS_CHOICES.map((m) => (
              <button key={m} className={`px-chip ${focusMins === m ? 'on' : ''}`} onClick={() => setFocusMins(m)}>{m} min</button>
            ))}
          </div>
          <div className="chip-row">
            <button className="px-btn" onClick={() => setTimer({ phase: 'focus', minutes: focusMins, endsAt: Date.now() + focusMins * 60_000, startedAt: Date.now(), questId: null })}>
              START FREE FOCUS
            </button>
          </div>
        </>
      ) : timer.phase === 'choose-break' ? null : (
        <div className="chip-row">
          {timer.pausedLeft != null
            ? <button className="px-btn" onClick={resume}>RESUME</button>
            : <button className="px-btn" onClick={pause}>PAUSE</button>}
          <button className="px-btn ghost" onClick={() => setTimer({ ...timer, stopRequested: true })}>
            {onBreak ? 'END BREAK' : 'STOP'}
          </button>
        </div>
      )}
    </Win>
  )
}

/* ---------------- work hours ---------------- */

function WorkHours({ sessions }) {
  const today = dayKey()
  const monday = shiftDay(today, -((new Date().getDay() + 6) % 7))
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = shiftDay(monday, i)
    return { day, mins: sessions.filter((s) => s.date === day).reduce((a, s) => a + s.minutes, 0) }
  })
  const max = Math.max(60, ...week.map((d) => d.mins))
  const todayMins = week.find((d) => d.day === today)?.mins || 0
  const weekMins = week.reduce((a, d) => a + d.mins, 0)

  return (
    <Win title="WORK HOURS" tone="blue" className="work-hours" extra={<span className="px-pill">week: {fmtHours(weekMins)}</span>}>
      <p className="hours-today"><b>{fmtHours(todayMins)}</b> focused today</p>
      <div className="week-bars">
        {week.map((d, i) => (
          <div key={d.day} className={d.day === today ? 'today' : ''}>
            <span className="bar-val">{d.mins ? fmtHours(d.mins) : ''}</span>
            <i style={{ height: `${Math.max(3, (d.mins / max) * 100)}%` }} />
            <span>{'MTWTFSS'[i]}</span>
          </div>
        ))}
      </div>
    </Win>
  )
}

/* ---------------- page ---------------- */

export default function WorkPage({ onHome, setHistory, quests, setQuests, sessions, setSessions }) {
  const [timer, setTimer] = useStored('timer', IDLE)
  const [focusMins, setFocusMins] = useStored('focusMins', 25)
  const handled = useRef(false)

  function logSession(minutes, questId) {
    if (minutes < 1) return
    setSessions((s) => [...s, { date: dayKey(), minutes: Math.round(minutes), questId }])
  }

  function startQuest(questId) {
    if (timer.phase === 'focus' && timer.questId === questId) return
    if (timer.phase === 'focus') logSession((Date.now() - timer.startedAt) / 60_000, timer.questId)
    setTimer({ phase: 'focus', minutes: focusMins, endsAt: Date.now() + focusMins * 60_000, startedAt: Date.now(), questId })
  }

  function logGlass() {
    const today = dayKey()
    setHistory((h) => ({ ...h, [today]: { ...(h[today] || {}), water: ((h[today] || {}).water || 0) + 1 } }))
  }

  // Watches for a round finishing (even after the tab was in the background) or a stop request.
  useEffect(() => {
    handled.current = false
    if (timer.phase !== 'focus' && timer.phase !== 'break') return
    if (timer.pausedLeft != null && !timer.stopRequested) return

    function finish() {
      if (handled.current) return
      handled.current = true
      if (timer.phase === 'focus') {
        const stoppedEarly = timer.stopRequested
        const elapsed = stoppedEarly
          ? (timer.minutes * 60_000 - (timer.pausedLeft ?? timer.endsAt - Date.now())) / 60_000
          : timer.minutes
        logSession(elapsed, timer.questId)
        if (stoppedEarly) {
          setTimer(IDLE)
          return
        }
        if (timer.questId) setQuests((all) => all.map((q) => (q.id === timer.questId ? { ...q, rounds: (q.rounds || 0) + 1 } : q)))
        playJingle()
        setTimer({ phase: 'choose-break', questId: timer.questId })
      } else {
        if (!timer.stopRequested) playJingle()
        setTimer(IDLE)
      }
    }

    if (timer.stopRequested) return finish()
    const check = () => { if (Date.now() >= timer.endsAt) finish() }
    check()
    const t = setInterval(check, 500)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer])

  return (
    <div className="work-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">WORK · INTERNSHIP</h1>
      </header>

      <div className="work-grid">
        <QuestBoard quests={quests} setQuests={setQuests} activeId={timer.phase === 'focus' ? timer.questId : null} onStart={startQuest} />
        <div className="work-side">
          <FocusDesk
            key={timer.phase}
            timer={timer}
            setTimer={setTimer}
            quests={quests}
            focusMins={focusMins}
            setFocusMins={setFocusMins}
            onLogGlass={logGlass}
          />
          <WorkHours sessions={sessions} />
        </div>
      </div>

      <AnimatePresence>
        {timer.phase === 'choose-break' && (
          <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal px-border" initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }}>
              <p className="modal-title">ROUND DONE! 🍅</p>
              <div className="modal-sprites"><Sprite name="girl" scale={4} className="hop" /><Sprite name="cat" scale={3} className="hop" /></div>
              <p>Take a break?</p>
              <div className="chip-row">
                {BREAK_CHOICES.map((m) => (
                  <button key={m} className="px-btn" onClick={() => setTimer({ phase: 'break', minutes: m, endsAt: Date.now() + m * 60_000, questId: timer.questId })}>
                    {m} MIN
                  </button>
                ))}
                <button className="px-btn ghost" onClick={() => setTimer(IDLE)}>SKIP</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
