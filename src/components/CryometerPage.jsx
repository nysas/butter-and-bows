import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Portal, Sprite, Win } from './Pixel'
import { dayKey, useStored } from '../store'

const REASONS = [
  { id: 'sad', label: 'Sad', icon: '😢', color: '#7fb2e0' },
  { id: 'happy', label: 'Happy', icon: '🥹', color: '#e3bf4c' },
  { id: 'stressed', label: 'Stressed', icon: '😣', color: '#ee8aa5' },
  { id: 'overwhelmed', label: 'Overwhelmed', icon: '😵‍💫', color: '#b99ad8' },
  { id: 'missing', label: 'Missing someone', icon: '🫂', color: '#c99a76' },
  { id: 'movie', label: 'Movie / book', icon: '🎬', color: '#a9d2f0' },
  { id: 'pms', label: 'PMS', icon: '🩸', color: '#e0607e' },
  { id: 'angry', label: 'Angry', icon: '😤', color: '#f59a6b' },
]
const REASON = Object.fromEntries(REASONS.map((r) => [r.id, r]))
const AMOUNTS = [
  { id: 'teary', label: 'A little teary', icon: '🥲', size: 16 },
  { id: 'cried', label: 'Cried', icon: '😢', size: 21 },
  { id: 'sobbed', label: 'Sobbed', icon: '😭', size: 26 },
]
const AMOUNT = Object.fromEntries(AMOUNTS.map((a) => [a.id, a]))
const HELPERS = ['🗣️ Talked to someone', '🎧 Music', '😴 Nap', '🐾 Pets', '🍫 Food', '🚿 Shower', '📝 Journaling', '🤗 A hug']
const KIND_WORDS = [
  "It's okay to cry. You're allowed to feel everything 💗",
  'Tears are just feelings leaving your body. Proud of you for letting them out',
  "You're doing your best, and that's more than enough 🌸",
  "Sending you the biggest squishy hug. I'm right here 🫂",
  'Drink some water and be extra gentle with yourself tonight 💧',
  "Whatever it is, you don't have to carry it alone ✨",
]
const HAPPY_WORDS = ['Happy tears are the best tears 🥹✨', 'Your heart is so full, I love that for you 💗']

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

/* ---------------- jar ---------------- */

function TearJar({ cries, month, setMonth, newestId, onPick }) {
  const [y, m] = month.split('-').map(Number)
  const inMonth = cries.filter((c) => c.date.startsWith(month))
  const isThisMonth = month === monthKey(new Date())
  const used = REASONS.filter((r) => inMonth.some((c) => c.why === r.id))
  const perRow = 6

  return (
    <Win title="TEAR JAR" tone="blue" className="tear-jar-win">
      <div className="cal-head">
        <button className="px-chip" onClick={() => setMonth(monthKey(new Date(y, m - 2, 1)))} aria-label="Previous month">◀</button>
        <span>{new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }).toUpperCase()}</span>
        <button className="px-chip" disabled={isThisMonth} onClick={() => setMonth(monthKey(new Date(y, m, 1)))} aria-label="Next month">▶</button>
      </div>
      <div className="tear-stage">
        <div className="tear-lid" />
        <div className="tear-jar px-border">
          {inMonth.map((c, i) => {
            const row = Math.floor(i / perRow)
            const col = i % perRow
            const size = AMOUNT[c.amount]?.size || 20
            return (
              <motion.button
                key={c.id}
                className="tear-drop"
                style={{ left: `${8 + col * 14 + (row % 2) * 4}%`, bottom: 6 + row * 24, width: size, height: size * 1.3, background: REASON[c.why]?.color }}
                initial={c.id === newestId ? { y: -260, opacity: 0.4 } : false}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 160, damping: 14 }}
                onClick={() => onPick(c)}
                aria-label={`${REASON[c.why]?.label} cry on ${c.date}`}
              />
            )
          })}
        </div>
      </div>
      <p className="tear-caption">
        {inMonth.length === 0
          ? `No tears ${isThisMonth ? 'this month' : 'that month'} ☀️`
          : `${inMonth.length} ${inMonth.length === 1 ? 'tear' : 'tears'} ${isThisMonth ? 'this month' : 'that month'}. It's okay to feel 💗`}
      </p>
      {used.length > 0 && (
        <div className="tear-legend">
          {used.map((r) => <span key={r.id}><i style={{ background: r.color }} />{r.label}</span>)}
        </div>
      )}
      {inMonth.length > 0 && <p className="sticker-hint" style={{ textAlign: 'center', marginTop: 8 }}>tap a teardrop to see it</p>}
    </Win>
  )
}

/* ---------------- log ---------------- */

function LogCry({ onSave }) {
  const [why, setWhy] = useState(null)
  const [amount, setAmount] = useState('cried')
  const [helped, setHelped] = useState([])
  const [note, setNote] = useState('')

  function save() {
    if (!why) return
    onSave({ why, amount, helped, note: note.trim() })
    setWhy(null)
    setAmount('cried')
    setHelped([])
    setNote('')
  }

  return (
    <Win title="I CRIED" tone="pink" className="log-cry">
      <span className="nq-label">WHY?</span>
      <div className="cry-chips">
        {REASONS.map((r) => (
          <button key={r.id} className={`px-chip ${why === r.id ? 'on' : ''}`} onClick={() => setWhy(r.id)}>{r.icon} {r.label}</button>
        ))}
      </div>
      <span className="nq-label">HOW MUCH?</span>
      <div className="cry-chips">
        {AMOUNTS.map((a) => (
          <button key={a.id} className={`px-chip ${amount === a.id ? 'on' : ''}`} onClick={() => setAmount(a.id)}>{a.icon} {a.label}</button>
        ))}
      </div>
      <span className="nq-label">WHAT HELPED? <small>(pick any)</small></span>
      <div className="cry-chips">
        {HELPERS.map((h) => (
          <button
            key={h}
            className={`px-chip ${helped.includes(h) ? 'on' : ''}`}
            onClick={() => setHelped((list) => (list.includes(h) ? list.filter((x) => x !== h) : [...list, h]))}
          >
            {h}
          </button>
        ))}
      </div>
      <input className="cry-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={100} placeholder="a few words, only if you want…" />
      <div className="chip-row">
        <button className="px-btn" disabled={!why} onClick={save}>💧 ADD MY TEAR</button>
      </div>
    </Win>
  )
}

/* ---------------- popups ---------------- */

function Hug({ cry, onClose }) {
  const [pet] = useState(() => (Math.random() < 0.5 ? 'cat' : 'dog'))
  const [words] = useState(() => {
    const list = cry.why === 'happy' ? HAPPY_WORDS : KIND_WORDS
    return list[Math.floor(Math.random() * list.length)]
  })
  return (
    <Portal>
      <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.div className="modal hug-modal px-border" initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} onClick={(e) => e.stopPropagation()}>
          <div className="hug-scene">
            <span className="hug-hearts" aria-hidden="true">💗 💗 💗</span>
            <Sprite name="girl" scale={4} />
            <div className="hug-pet"><Sprite name={pet} scale={4} /></div>
          </div>
          <p className="modal-title">{pet === 'cat' ? 'MOCHI' : 'BRUNO'} SAYS</p>
          <p className="hug-words">{words}</p>
          <button className="px-btn" onClick={onClose}>THANK YOU 🫶</button>
        </motion.div>
      </motion.div>
    </Portal>
  )
}

function TearDetails({ cry, onDelete, onClose }) {
  const [y, m, d] = cry.date.split('-').map(Number)
  return (
    <Portal>
      <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.div className="modal px-border tear-detail" initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.8, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
          <span className="tear-drop big" style={{ background: REASON[cry.why]?.color }} aria-hidden="true" />
          <p className="modal-title">{REASON[cry.why]?.icon} {REASON[cry.why]?.label}</p>
          <p>{new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}{cry.time ? ` · ${cry.time}` : ''}</p>
          <p>{AMOUNT[cry.amount]?.icon} {AMOUNT[cry.amount]?.label}</p>
          {cry.helped?.length > 0 && <p>helped: {cry.helped.join(', ')}</p>}
          {cry.note && <p className="hug-words">“{cry.note}”</p>}
          <div className="nq-actions">
            <button className="link-btn danger" onClick={onDelete}>delete</button>
            <button className="px-btn" onClick={onClose}>CLOSE</button>
          </div>
        </motion.div>
      </motion.div>
    </Portal>
  )
}

/* ---------------- page ---------------- */

export default function CryometerPage({ onHome }) {
  const [cries, setCries] = useStored('cries', [])
  const [month, setMonth] = useState(() => monthKey(new Date()))
  const [newestId, setNewestId] = useState(null)
  const [hug, setHug] = useState(null)
  const [picked, setPicked] = useState(null)

  function save(data) {
    const now = new Date()
    const cry = { ...data, id: Date.now(), date: dayKey(now), time: now.toTimeString().slice(0, 5) }
    setCries((all) => [...all, cry])
    setMonth(monthKey(now))
    setNewestId(cry.id)
    setTimeout(() => setHug(cry), 900)
  }

  return (
    <div className="cry-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">CRYOMETER</h1>
      </header>
      <div className="cry-grid">
        <TearJar cries={cries} month={month} setMonth={setMonth} newestId={newestId} onPick={setPicked} />
        <LogCry onSave={save} />
      </div>
      <AnimatePresence>
        {hug && <Hug key={hug.id} cry={hug} onClose={() => setHug(null)} />}
        {picked && (
          <TearDetails
            key={`d-${picked.id}`}
            cry={picked}
            onClose={() => setPicked(null)}
            onDelete={() => { setCries((all) => all.filter((c) => c.id !== picked.id)); setPicked(null) }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
