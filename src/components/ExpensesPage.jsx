import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Win } from './Pixel'
import { PROFILE, dayKey, shiftDay, useStored } from '../store'

export const CATEGORIES = [
  { id: 'food', label: 'Food & cafés', icon: '🍜', color: 'var(--butter-deep)' },
  { id: 'travel', label: 'Travel', icon: '🚕', color: 'var(--blue-deep)' },
  { id: 'shopping', label: 'Shopping', icon: '🛍️', color: 'var(--pink-deep)' },
]
const CAT = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))

function rupees(n) {
  return `${PROFILE.currency}${n.toLocaleString('en-IN')}`
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

/* ---------------- piggy ---------------- */

function Piggy({ month, setMonth, expenses, coin }) {
  const [y, m] = month.split('-').map(Number)
  const monthName = new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const monthTotal = expenses.filter((e) => e.date.startsWith(month)).reduce((s, e) => s + e.amount, 0)
  const todayTotal = expenses.filter((e) => e.date === dayKey()).reduce((s, e) => s + e.amount, 0)
  const isThisMonth = month === monthKey(new Date())

  function shift(delta) {
    setMonth(monthKey(new Date(y, m - 1 + delta, 1)))
  }

  return (
    <Win title="PIGGY BANK" tone="pink" className="piggy-win">
      <div className="cal-head">
        <button className="px-chip" onClick={() => shift(-1)} aria-label="Previous month">◀</button>
        <span>{monthName.toUpperCase()}</span>
        <button className="px-chip" onClick={() => shift(1)} disabled={isThisMonth} aria-label="Next month">▶</button>
      </div>
      <div className="piggy-total">
        <b>{rupees(monthTotal)}</b>
        <span>{isThisMonth ? `spent this month · ${rupees(todayTotal)} today` : 'spent that month'}</span>
      </div>
      <div className="piggy-stage">
        <AnimatePresence>
          {coin && <motion.span key={coin} className="piggy-coin" initial={{ y: -50, opacity: 1 }} animate={{ y: 18, opacity: 0 }} transition={{ duration: 0.7, ease: 'easeIn' }} />}
        </AnimatePresence>
        <div className={`pig ${coin ? 'jiggle' : ''}`} key={coin || 'pig'}>
          <span className="pig-ear" />
          <span className="pig-slot" />
          <span className="pig-eye" />
          <span className="pig-blush" />
          <span className="pig-snout"><i /><i /></span>
          <span className="pig-leg l" />
          <span className="pig-leg r" />
          <span className="pig-tail" />
        </div>
      </div>
    </Win>
  )
}

/* ---------------- category share ---------------- */

function CategoryShare({ month, expenses }) {
  const [y, m] = month.split('-').map(Number)
  const monthName = new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'long' }).toUpperCase()
  const inMonth = expenses.filter((e) => e.date.startsWith(month))
  const total = inMonth.reduce((s, e) => s + e.amount, 0)
  const rows = CATEGORIES.map((c) => {
    const sum = inMonth.filter((e) => e.category === c.id).reduce((s, e) => s + e.amount, 0)
    return { ...c, sum, pct: total ? Math.round((sum / total) * 100) : 0 }
  }).sort((a, b) => b.sum - a.sum)

  return (
    <Win title={`${monthName} SPENDING`} tone="butter" className="cat-share">
      {total === 0 && <p className="empty">Nothing spent this month yet ✨</p>}
      {total > 0 && rows.map((r) => (
        <div key={r.id} className="share-row">
          <div className="share-top">
            <span>{r.icon} {r.label}</span>
            <b>{rupees(r.sum)} <small>({r.pct}%)</small></b>
          </div>
          <div className="share-bar"><i style={{ width: `${r.pct}%`, '--col': r.color }} /></div>
        </div>
      ))}
    </Win>
  )
}

/* ---------------- add spend ---------------- */

function AddSpend({ onLog, favourites, setFavourites, onUndo, canUndo }) {
  const [digits, setDigits] = useState('')
  const [category, setCategory] = useState('food')
  const [naming, setNaming] = useState(false)
  const [favName, setFavName] = useState('')
  const [editFavs, setEditFavs] = useState(false)
  const amount = Number(digits || 0)

  function press(key) {
    if (key === '⌫') setDigits((d) => d.slice(0, -1))
    else setDigits((d) => (d.length >= 7 || (d === '' && key === '0') ? d : d + key))
  }

  function log() {
    if (!amount) return
    onLog({ amount, category })
    setDigits('')
  }

  function saveFav(e) {
    e.preventDefault()
    if (!amount || !favName.trim()) return
    setFavourites((f) => [...f, { id: Date.now(), label: favName.trim(), amount, category }])
    onLog({ amount, category, label: favName.trim() })
    setFavName('')
    setNaming(false)
    setDigits('')
  }

  return (
    <Win
      title="ADD A SPEND"
      tone="blue"
      className="add-spend"
      extra={favourites.length > 0 && (
        <button className="link-btn" onClick={() => setEditFavs((v) => !v)}>{editFavs ? 'done' : 'edit favourites'}</button>
      )}
    >
      {favourites.length > 0 && (
        <div className="favs">
          {favourites.map((f) => (
            <motion.button
              key={f.id}
              className="fav px-border"
              whileTap={{ scale: 0.9 }}
              onClick={() => (editFavs ? setFavourites((all) => all.filter((x) => x.id !== f.id)) : onLog({ amount: f.amount, category: f.category, label: f.label }))}
            >
              {editFavs && <span className="fav-x">✕</span>}
              <span>{CAT[f.category]?.icon} {f.label}</span>
              <b>{rupees(f.amount)}</b>
            </motion.button>
          ))}
        </div>
      )}

      <div className="amount-display">{rupees(amount)}</div>

      <div className="cat-chips">
        {CATEGORIES.map((c) => (
          <button key={c.id} className={`px-chip ${category === c.id ? 'on' : ''}`} onClick={() => setCategory(c.id)}>
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      <div className="keypad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0'].map((k) => (
          <motion.button key={k} whileTap={{ scale: 0.88 }} className="key px-border" onClick={() => press(k)}>{k}</motion.button>
        ))}
        <motion.button whileTap={{ scale: 0.88 }} className="key key-ok px-border" onClick={log} disabled={!amount} aria-label="Log spend">✓</motion.button>
      </div>

      <AnimatePresence initial={false}>
        {naming ? (
          <motion.form key="name" className="fav-form" onSubmit={saveFav} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
            <input autoFocus value={favName} onChange={(e) => setFavName(e.target.value)} maxLength={24} placeholder="Name it, e.g. Coffee" />
            <button type="submit" className="px-btn small" disabled={!favName.trim()}>SAVE + LOG</button>
            <button type="button" className="link-btn" onClick={() => setNaming(false)}>cancel</button>
          </motion.form>
        ) : (
          <motion.div key="actions" className="spend-actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <button className="link-btn" disabled={!amount} onClick={() => setNaming(true)}>⭐ save as favourite</button>
            {canUndo && <button className="link-btn" onClick={onUndo}>undo last spend</button>}
          </motion.div>
        )}
      </AnimatePresence>
    </Win>
  )
}

/* ---------------- week chart ---------------- */

function WeekChart({ expenses }) {
  const today = dayKey()
  const monday = shiftDay(today, -((new Date().getDay() + 6) % 7))
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = shiftDay(monday, i)
    return { day, sum: expenses.filter((e) => e.date === day).reduce((s, e) => s + e.amount, 0) }
  })
  const max = Math.max(1, ...week.map((d) => d.sum))
  const total = week.reduce((s, d) => s + d.sum, 0)

  return (
    <Win title="THIS WEEK" tone="latte" className="week-spend" extra={<span className="px-pill">{rupees(total)}</span>}>
      <div className="week-bars spend-bars">
        {week.map((d, i) => (
          <div key={d.day} className={d.day === today ? 'today' : ''}>
            <span className="bar-val">{d.sum ? rupees(d.sum) : ''}</span>
            <i style={{ height: `${Math.max(3, (d.sum / max) * 100)}%` }} />
            <span>{'MTWTFSS'[i]}</span>
          </div>
        ))}
      </div>
    </Win>
  )
}

/* ---------------- page ---------------- */

export default function ExpensesPage({ onHome, expenses, setExpenses }) {
  const [favourites, setFavourites] = useStored('favouriteSpends', [])
  const [month, setMonth] = useState(() => monthKey(new Date()))
  const [coin, setCoin] = useState(0)
  const [toast, setToast] = useState(null)

  function log({ amount, category, label }) {
    const entry = { id: Date.now(), date: dayKey(), amount, category, ...(label ? { label } : {}) }
    setExpenses((all) => [...all, entry])
    setMonth(monthKey(new Date()))
    setCoin(entry.id)
    setToast({ id: entry.id, text: `${CAT[category].icon} ${label ? `${label} ` : ''}${rupees(amount)} logged` })
    setTimeout(() => setToast((t) => (t?.id === entry.id ? null : t)), 1800)
  }

  const lastToday = [...expenses].reverse().find((e) => e.date === dayKey())

  return (
    <div className="exp-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">EXPENSES</h1>
      </header>
      <div className="exp-grid">
        <div className="exp-col">
          <Piggy month={month} setMonth={setMonth} expenses={expenses} coin={coin} />
          <CategoryShare month={month} expenses={expenses} />
        </div>
        <div className="exp-col">
          <AddSpend
            onLog={log}
            favourites={favourites}
            setFavourites={setFavourites}
            canUndo={Boolean(lastToday)}
            onUndo={() => setExpenses((all) => all.filter((e) => e.id !== lastToday.id))}
          />
          <WeekChart expenses={expenses} />
        </div>
      </div>
      <AnimatePresence>
        {toast && (
          <motion.div key={toast.id} className="toast px-border" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
