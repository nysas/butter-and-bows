import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Portal, Sprite, Win } from './Pixel'
import { Fireworks, XpPop } from './Effects'
import { playJingle } from '../sound'
import { dayKey } from '../store'
import { DREAM_XP, EMPTY_VISION, STEP_XP } from '../vision'

const DREAM_EMOJIS = ['✈️', '💼', '🎓', '💅', '💸', '🏡', '💪', '📚', '🎨', '💖', '🌍', '👑']
const STICKERS = ['💖', '🦋', '🌸', '⭐', '🎀', '🍓', '🌈', '✨', '🐱', '🐶', '🐟', '🌙']
const QUOTE_IDEAS = ['glow up era ✨', 'main character energy', 'slayy 💅', 'she believed she could, so she did', 'soft life only 🌸', 'trust the timing', 'romanticise your life', 'it’s my year 👑']
const NOTE_COLORS = ['#fbeaa8', '#f9c9d6', '#cfe4f7', '#e6cdb4']

// Drag anything on the map; a press without movement counts as a tap.
function useDraggable(mapRef, { x, y, onMove, onTap }) {
  const drag = useRef(null)
  const [live, setLive] = useState(null)

  function toPct(clientX, clientY) {
    const box = mapRef.current.getBoundingClientRect()
    return {
      x: Math.min(95, Math.max(3, ((clientX - box.left) / box.width) * 100)),
      y: Math.min(94, Math.max(4, ((clientY - box.top) / box.height) * 100)),
    }
  }

  return {
    pos: live || { x, y },
    dragging: Boolean(live),
    handlers: {
      onPointerDown(e) {
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { sx: e.clientX, sy: e.clientY, moved: false }
      },
      onPointerMove(e) {
        if (!drag.current) return
        if (!drag.current.moved && Math.hypot(e.clientX - drag.current.sx, e.clientY - drag.current.sy) < 6) return
        drag.current.moved = true
        setLive(toPct(e.clientX, e.clientY))
      },
      onPointerUp(e) {
        if (!drag.current) return
        if (drag.current.moved) onMove(toPct(e.clientX, e.clientY))
        else onTap?.()
        drag.current = null
        setLive(null)
      },
    },
  }
}

function MapItem({ mapRef, item, onMove, onTap, className, children }) {
  const { pos, dragging, handlers } = useDraggable(mapRef, { x: item.x, y: item.y, onMove, onTap })
  return (
    <div
      className={`map-item ${className} ${dragging ? 'dragging' : ''}`}
      style={{ left: `${pos.x}%`, top: `${pos.y}%`, '--tilt': `${item.tilt || 0}deg` }}
      {...handlers}
    >
      {children}
    </div>
  )
}

/* ---------------- dream sheet ---------------- */

function DreamSheet({ dream, onChange, onDelete, onClose }) {
  const [step, setStep] = useState('')
  const [pop, setPop] = useState(null)
  const [party, setParty] = useState(false)
  const doneCount = dream.steps.filter((s) => s.done).length

  function toggleStep(s) {
    if (!s.done) setPop({ id: s.id, n: Date.now() })
    onChange({ steps: dream.steps.map((x) => (x.id === s.id ? { ...x, done: !x.done, doneOn: !x.done ? dayKey() : null } : x)) })
  }

  function achieve() {
    onChange({ achieved: !dream.achieved, achievedOn: dream.achieved ? null : dayKey() })
    if (!dream.achieved) {
      setParty(true)
      playJingle()
      setTimeout(() => setParty(false), 3500)
    }
  }

  return (
    <Portal>
      <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        {party && <Fireworks />}
        <motion.div className="modal person-form dream-sheet px-border" initial={{ scale: 0.85 }} animate={{ scale: 1 }} exit={{ scale: 0.85, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
          <div className="emoji-grid small">
            {DREAM_EMOJIS.map((e) => <button key={e} className={dream.emoji === e ? 'on' : ''} onClick={() => onChange({ emoji: e })}>{e}</button>)}
          </div>
          <input className="pf-name" value={dream.name} onChange={(e) => onChange({ name: e.target.value })} maxLength={40} placeholder="My dream…" />

          <span className="nq-label">STEPS <small>({doneCount}/{dream.steps.length} · +{STEP_XP} XP each)</small></span>
          <ul className="steps-list">
            {dream.steps.map((s) => (
              <li key={s.id} className={s.done ? 'done' : ''} style={{ position: 'relative' }}>
                {pop?.id === s.id && <XpPop key={pop.n} amount={STEP_XP} />}
                <button className={`px-check-btn ${s.done ? 'on' : ''}`} onClick={() => toggleStep(s)} aria-label={`Step: ${s.text}`}>{s.done ? '✓' : ''}</button>
                <span className="step-text">{s.text}</span>
                <button className="del-btn" onClick={() => onChange({ steps: dream.steps.filter((x) => x.id !== s.id) })} aria-label="Remove step">✕</button>
              </li>
            ))}
          </ul>
          <form className="fav-form" onSubmit={(e) => { e.preventDefault(); if (step.trim()) { onChange({ steps: [...dream.steps, { id: Date.now(), text: step.trim(), done: false }] }); setStep('') } }}>
            <input value={step} onChange={(e) => setStep(e.target.value)} maxLength={60} placeholder="add a small step…" />
            <button type="submit" className="px-btn small" disabled={!step.trim()}>ADD</button>
          </form>

          <button className={`px-btn dream-true ${dream.achieved ? 'ghost' : ''}`} onClick={achieve}>
            {dream.achieved ? '👑 dream came true! (tap to undo)' : `🎉 MY DREAM CAME TRUE · +${DREAM_XP} XP`}
          </button>
          <div className="nq-actions">
            <button className="link-btn danger" onClick={onDelete}>delete dream</button>
            <button className="px-btn" onClick={onClose}>DONE</button>
          </div>
        </motion.div>
      </motion.div>
    </Portal>
  )
}

/* ---------------- page ---------------- */

export default function VisionPage({ onHome, vision, setVision }) {
  const v = { ...EMPTY_VISION, ...vision }
  const mapRef = useRef(null)
  const [openId, setOpenId] = useState(null)
  const [selected, setSelected] = useState(null) // sticker/quote id showing its ✕
  const [tray, setTray] = useState(null) // null | 'sticker' | 'quote'
  const [quote, setQuote] = useState('')

  const update = (key, id, patch) => setVision((prev) => {
    const p = { ...EMPTY_VISION, ...prev }
    return { ...p, [key]: p[key].map((x) => (x.id === id ? { ...x, ...patch } : x)) }
  })
  const add = (key, item) => setVision((prev) => {
    const p = { ...EMPTY_VISION, ...prev }
    return { ...p, [key]: [...p[key], item] }
  })
  const remove = (key, id) => setVision((prev) => {
    const p = { ...EMPTY_VISION, ...prev }
    return { ...p, [key]: p[key].filter((x) => x.id !== id) }
  })

  function newDream() {
    const n = v.dreams.length
    const id = Date.now()
    add('dreams', { id, name: '', emoji: DREAM_EMOJIS[n % DREAM_EMOJIS.length], x: 12 + ((n * 23) % 72), y: 82 - ((n * 17) % 66), steps: [], achieved: false })
    setOpenId(id)
  }

  const next = v.dreams.find((d) => !d.achieved)
  const girlAt = next || v.dreams[v.dreams.length - 1]
  const open = v.dreams.find((d) => d.id === openId)
  const achievedCount = v.dreams.filter((d) => d.achieved).length

  return (
    <div className="vision-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">VISION BOARD</h1>
      </header>

      <Win
        title="DREAM MAP 2027"
        tone="pink"
        className="dream-win"
        extra={<span className="px-pill">{achievedCount}/{v.dreams.length} dreams come true</span>}
      >
        <div className="map-tools">
          <button className="px-btn small" onClick={newDream}>+ DREAM</button>
          <button className={`px-chip ${tray === 'sticker' ? 'on' : ''}`} onClick={() => setTray(tray === 'sticker' ? null : 'sticker')}>+ sticker</button>
          <button className={`px-chip ${tray === 'quote' ? 'on' : ''}`} onClick={() => setTray(tray === 'quote' ? null : 'quote')}>+ quote</button>
          <span className="notify-note">drag anything to move it</span>
        </div>
        <AnimatePresence>
          {tray === 'sticker' && (
            <motion.div className="tray" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              {STICKERS.map((s) => (
                <button key={s} className="tray-sticker" onClick={() => add('stickers', { id: Date.now(), emoji: s, x: 20 + Math.random() * 60, y: 20 + Math.random() * 60, tilt: Math.round(Math.random() * 30 - 15) })}>{s}</button>
              ))}
            </motion.div>
          )}
          {tray === 'quote' && (
            <motion.div className="tray" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              {QUOTE_IDEAS.map((q) => (
                <button key={q} className="food-chip" onClick={() => add('quotes', { id: Date.now(), text: q, x: 15 + Math.random() * 60, y: 15 + Math.random() * 60, tilt: Math.round(Math.random() * 10 - 5), color: NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)] })}>{q}</button>
              ))}
              <form className="fav-form" onSubmit={(e) => { e.preventDefault(); if (quote.trim()) { add('quotes', { id: Date.now(), text: quote.trim(), x: 40, y: 40, tilt: -3, color: NOTE_COLORS[0] }); setQuote('') } }}>
                <input value={quote} onChange={(e) => setQuote(e.target.value)} maxLength={50} placeholder="…or write your own" />
                <button type="submit" className="px-btn small" disabled={!quote.trim()}>PIN IT</button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="dream-map px-border" ref={mapRef} onPointerDown={(e) => { if (e.target === e.currentTarget) setSelected(null) }}>
          <svg className="map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline points={v.dreams.map((d) => `${d.x},${d.y}`).join(' ')} />
          </svg>
          <span className="map-castle" aria-hidden="true">🏰</span>
          {v.dreams.length === 0 && <p className="map-empty">Tap <b>+ DREAM</b> to put your first dream on the map 🗺️</p>}

          {v.quotes.map((q) => (
            <MapItem key={q.id} mapRef={mapRef} item={q} className="map-quote" onMove={(p) => update('quotes', q.id, p)} onTap={() => setSelected(q.id)}>
              <span className="quote-note" style={{ background: q.color }}>{q.text}</span>
              {selected === q.id && <button className="item-x" onPointerDown={(e) => e.stopPropagation()} onClick={() => remove('quotes', q.id)}>✕</button>}
            </MapItem>
          ))}
          {v.stickers.map((s) => (
            <MapItem key={s.id} mapRef={mapRef} item={s} className="map-sticker" onMove={(p) => update('stickers', s.id, p)} onTap={() => setSelected(s.id)}>
              <span>{s.emoji}</span>
              {selected === s.id && <button className="item-x" onPointerDown={(e) => e.stopPropagation()} onClick={() => remove('stickers', s.id)}>✕</button>}
            </MapItem>
          ))}
          {v.dreams.map((d, i) => (
            <MapItem key={d.id} mapRef={mapRef} item={d} className={`map-dream ${d.achieved ? 'done' : ''} ${next?.id === d.id ? 'next' : ''}`} onMove={(p) => update('dreams', d.id, p)} onTap={() => setOpenId(d.id)}>
              <span className="dream-node">{d.achieved ? '👑' : d.emoji}</span>
              <span className="dream-label">{i + 1}. {d.name || 'new dream'}</span>
              {d.steps.length > 0 && <span className="dream-steps">{d.steps.filter((s) => s.done).length}/{d.steps.length}</span>}
            </MapItem>
          ))}
          {girlAt && (
            <motion.div className="map-girl" initial={false} animate={{ left: `${girlAt.x}%`, top: `${girlAt.y}%` }} transition={{ type: 'spring', stiffness: 60, damping: 14 }}>
              <Sprite name="girl" scale={2} className="hop" />
            </motion.div>
          )}
        </div>
      </Win>

      <AnimatePresence>
        {open && (
          <DreamSheet
            key={open.id}
            dream={open}
            onChange={(patch) => update('dreams', open.id, patch)}
            onDelete={() => { remove('dreams', open.id); setOpenId(null) }}
            onClose={() => setOpenId(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
