import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Portal, Sprite, Win } from './Pixel'
import { XpPop } from './Effects'
import { XP } from '../game'
import { playJingle } from '../sound'
import { dayKey, shiftDay, useStored } from '../store'

export const BOOK_XP = 50
const COVER_COLORS = ['#f9c9d6', '#fbeaa8', '#cfe4f7', '#e6cdb4', '#ee8aa5', '#7fb2e0', '#e3bf4c', '#d9c6ee']
const PAGE_CHIPS = [10, 20, 50]
const MINUTE_CHIPS = [15, 30]

// Logging any reading also ticks "Reading" on Home.
function logReading(setHistory, { minutes = 0, pages = 0 }) {
  const today = dayKey()
  setHistory((h) => {
    const rec = h[today] || {}
    return {
      ...h,
      [today]: { ...rec, readMin: (rec.readMin || 0) + minutes, readPages: (rec.readPages || 0) + pages, reading: true },
    }
  })
}

function fmtDay(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'long' })
}

function fmtClock(ms) {
  const s = Math.floor(ms / 1000)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/* ---------------- nook + timer ---------------- */

function ReadingNook({ history, setHistory }) {
  const [timer, setTimer] = useStored('readTimer', { running: false, startedAt: null, banked: 0 })
  const [now, setNow] = useState(Date.now())
  const [pop, setPop] = useState(0)
  const today = history[dayKey()] || {}
  const elapsed = timer.banked + (timer.running ? now - timer.startedAt : 0)

  useEffect(() => {
    if (!timer.running) return
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [timer.running])

  function start() {
    setNow(Date.now())
    setTimer((t) => ({ ...t, running: true, startedAt: Date.now() }))
  }
  function pause() {
    setTimer((t) => ({ running: false, startedAt: null, banked: t.banked + (Date.now() - t.startedAt) }))
  }
  function stop() {
    const minutes = Math.round(elapsed / 60_000)
    if (minutes > 0) {
      if (!today.reading) setPop((p) => p + 1)
      logReading(setHistory, { minutes })
    }
    setTimer({ running: false, startedAt: null, banked: 0 })
  }
  function quick(minutes) {
    if (!today.reading) setPop((p) => p + 1)
    logReading(setHistory, { minutes })
  }

  return (
    <Win title="READING NOOK" tone="latte" className="nook-win" extra={<span className="px-pill">{today.readMin || 0} min today</span>}>
      <div className={`nook px-border ${timer.running ? 'reading' : ''}`}>
        <span className="nook-window" aria-hidden="true" />
        <span className="nook-lamp" aria-hidden="true" />
        <span className="nook-shelf" aria-hidden="true"><i /><i /><i /><i /></span>
        <div className="nook-girl"><Sprite name="girl" scale={4} /></div>
        <span className="nook-book" aria-hidden="true" />
        <div className="nook-chair" />
        <div className="nook-cat"><Sprite name="cat" scale={3} mood="sleepy" /></div>
      </div>
      <div className="clock">{fmtClock(elapsed)}</div>
      <div className="chip-row">
        {pop > 0 && <XpPop key={pop} amount={XP.habit} />}
        {timer.running
          ? <button className="px-btn" onClick={pause}>PAUSE</button>
          : <button className="px-btn" onClick={start}>{elapsed ? 'RESUME' : '▶ START READING'}</button>}
        {elapsed > 0 && <button className="px-btn ghost" onClick={stop}>STOP + SAVE</button>}
      </div>
      <div className="chip-row">
        <span className="nq-label" style={{ width: 'auto' }}>or add:</span>
        {MINUTE_CHIPS.map((m) => <button key={m} className="px-chip" onClick={() => quick(m)}>+{m} min</button>)}
      </div>
    </Win>
  )
}

/* ---------------- now reading ---------------- */

function NewBook({ onSave, onClose }) {
  const [title, setTitle] = useState('')
  const [pages, setPages] = useState('')
  const [color, setColor] = useState(COVER_COLORS[0])
  const valid = title.trim() && +pages > 0
  return (
    <Portal>
      <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.form
          className="modal person-form px-border"
          initial={{ scale: 0.85 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0.85, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          onSubmit={(e) => { e.preventDefault(); if (valid) onSave({ title: title.trim(), totalPages: +pages, color }) }}
        >
          <p className="modal-title">NEW BOOK 📖</p>
          <div className="pf-avatar"><span className="book-cover big" style={{ background: color }}>📖</span></div>
          <input className="pf-name" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} placeholder="Book title" />
          <input className="pf-year" inputMode="numeric" value={pages} onChange={(e) => setPages(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="How many pages?" />
          <span className="nq-label">COVER COLOUR</span>
          <div className="cover-colors">
            {COVER_COLORS.map((c) => <button type="button" key={c} className={color === c ? 'on' : ''} style={{ background: c }} onClick={() => setColor(c)} aria-label="cover colour" />)}
          </div>
          <div className="nq-actions">
            <button type="button" className="link-btn" onClick={onClose}>cancel</button>
            <button type="submit" className="px-btn" disabled={!valid}>START READING</button>
          </div>
        </motion.form>
      </motion.div>
    </Portal>
  )
}

function NowReading({ books, setBooks, history, setHistory }) {
  const [adding, setAdding] = useState(false)
  const [pop, setPop] = useState(null)
  const reading = books.filter((b) => b.status === 'reading')
  const today = dayKey()

  function addPages(book, n) {
    const page = Math.min(book.currentPage + n, book.totalPages)
    const gained = page - book.currentPage
    if (!gained) return
    if (!history[today]?.reading) setPop({ id: book.id, n: Date.now(), xp: XP.habit })
    setBooks((all) => all.map((b) => (b.id === book.id ? { ...b, currentPage: page } : b)))
    logReading(setHistory, { pages: gained })
  }

  function finish(book) {
    const left = book.totalPages - book.currentPage
    setBooks((all) => all.map((b) => (b.id === book.id ? { ...b, currentPage: b.totalPages, status: 'done', finishedOn: today } : b)))
    if (left > 0) logReading(setHistory, { pages: left })
    else logReading(setHistory, {})
    setPop({ id: book.id, n: Date.now(), xp: BOOK_XP })
    playJingle()
  }

  return (
    <Win title="NOW READING" tone="blue" className="now-reading" extra={<button className="px-btn small" onClick={() => setAdding(true)}>+ BOOK</button>}>
      {reading.length === 0 && <p className="empty">Not reading anything yet. Tap <b>+ BOOK</b> 📖</p>}
      <ul className="reading-list">
        {reading.map((b) => {
          const pct = Math.round((b.currentPage / b.totalPages) * 100)
          return (
            <li key={b.id} className="reading-item px-border">
              {pop?.id === b.id && <XpPop key={pop.n} amount={pop.xp} />}
              <span className="book-cover" style={{ background: b.color }}>📖</span>
              <div className="reading-main">
                <b>{b.title}</b>
                <small>page {b.currentPage} / {b.totalPages} · {pct}%</small>
                <span className="px-bar tone-butter reading-bar"><span style={{ width: `${pct}%` }} /></span>
                <div className="reading-actions">
                  {PAGE_CHIPS.map((n) => <button key={n} className="px-chip" onClick={() => addPages(b, n)}>+{n} pages</button>)}
                  <button className="px-chip finish-chip" onClick={() => finish(b)}>finished ✓</button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      <WeekReading history={history} />
      <AnimatePresence>
        {adding && (
          <NewBook
            onClose={() => setAdding(false)}
            onSave={(data) => { setBooks((all) => [...all, { ...data, id: Date.now(), currentPage: 0, status: 'reading', started: dayKey() }]); setAdding(false) }}
          />
        )}
      </AnimatePresence>
    </Win>
  )
}

function WeekReading({ history }) {
  const today = dayKey()
  const monday = shiftDay(today, -((new Date().getDay() + 6) % 7))
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = shiftDay(monday, i)
    return { d, min: history[d]?.readMin || 0, pages: history[d]?.readPages || 0 }
  })
  const max = Math.max(30, ...week.map((w) => w.min))
  const totals = week.reduce((a, w) => ({ min: a.min + w.min, pages: a.pages + w.pages }), { min: 0, pages: 0 })
  return (
    <>
      <p className="closet-sub" style={{ marginTop: 16 }}>THIS WEEK · {totals.min} min · {totals.pages} pages</p>
      <div className="week-bars read-bars">
        {week.map((w, i) => (
          <div key={w.d} className={w.d === today ? 'today' : ''}>
            <span className="bar-val">{w.min ? `${w.min}m` : ''}{w.pages ? ` ${w.pages}p` : ''}</span>
            <i style={{ height: `${Math.max(3, (w.min / max) * 100)}%` }} />
            <span>{'MTWTFSS'[i]}</span>
          </div>
        ))}
      </div>
    </>
  )
}

/* ---------------- bookshelf ---------------- */

function Bookshelf({ books, setBooks }) {
  const [picked, setPicked] = useState(null)
  const year = String(new Date().getFullYear())
  const done = books.filter((b) => b.status === 'done').sort((a, b) => (a.finishedOn || '').localeCompare(b.finishedOn || ''))
  const shelves = []
  for (let i = 0; i < Math.max(done.length, 1); i += 8) shelves.push(done.slice(i, i + 8))

  return (
    <Win title="MY BOOKSHELF" tone="butter" className="bookshelf" extra={<span className="px-pill">{done.filter((b) => b.finishedOn?.startsWith(year)).length} read in {year}</span>}>
      {shelves.map((row, i) => (
        <div key={i}>
          <div className="spines">
            {row.length === 0 && <p className="empty" style={{ padding: '30px 0 10px' }}>Finished books land here ✨</p>}
            {row.map((b) => (
              <motion.button
                key={b.id}
                className="spine"
                style={{ background: b.color, height: 70 + Math.min(b.totalPages, 600) / 10 }}
                initial={{ y: -40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                whileHover={{ y: -8 }}
                onClick={() => setPicked(b)}
              >
                <span>{b.title}</span>
              </motion.button>
            ))}
          </div>
          <div className="shelf-plank" />
        </div>
      ))}
      <AnimatePresence>
        {picked && (
          <Portal>
            <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPicked(null)}>
              <motion.div className="modal px-border" initial={{ scale: 0.85 }} animate={{ scale: 1 }} exit={{ scale: 0.85, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
                <span className="book-cover big" style={{ background: picked.color, margin: '0 auto' }}>📖</span>
                <p className="modal-title">{picked.title}</p>
                <p>{picked.totalPages} pages · finished {fmtDay(picked.finishedOn)}</p>
                <div className="nq-actions">
                  <button className="link-btn danger" onClick={() => { setBooks((all) => all.filter((b) => b.id !== picked.id)); setPicked(null) }}>delete</button>
                  <button className="px-btn" onClick={() => setPicked(null)}>CLOSE</button>
                </div>
              </motion.div>
            </motion.div>
          </Portal>
        )}
      </AnimatePresence>
    </Win>
  )
}

/* ---------------- page ---------------- */

export default function ReadingPage({ onHome, history, setHistory, books, setBooks }) {
  return (
    <div className="reading-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">READING</h1>
      </header>
      <div className="reading-grid">
        <ReadingNook history={history} setHistory={setHistory} />
        <NowReading books={books} setBooks={setBooks} history={history} setHistory={setHistory} />
        <Bookshelf books={books} setBooks={setBooks} />
      </div>
    </div>
  )
}
