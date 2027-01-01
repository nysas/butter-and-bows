import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Win } from './Pixel'
import { XpPop } from './Effects'
import {
  WISH_XP,
  celebrationDate,
  lastOccurrence,
  markWished,
  nextOccurrence,
  photoToDataUrl,
  turningAge,
  wishedFor,
} from '../birthdays'

const EMOJIS = ['🌸', '🐱', '🐶', '🌈', '🧸', '🍓', '🦋', '🌻', '🐰', '💖', '⭐', '🍰', '🎀', '🏄', '🎧', '👑']
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const TONES = ['pink', 'butter', 'blue', 'latte']

export function Avatar({ person, size = 44 }) {
  const tone = TONES[person.id % TONES.length]
  return (
    <span className={`bday-avatar tone-${tone}`} style={{ width: size, height: size, fontSize: size * 0.55 }}>
      {person.photo ? <img src={person.photo} alt="" /> : person.emoji}
    </span>
  )
}

function fmtDate(person, year) {
  return celebrationDate(person, year).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })
}

/* ---------------- add / edit ---------------- */

function PersonForm({ initial, onSave, onDelete, onClose }) {
  const [name, setName] = useState(initial?.name || '')
  const [month, setMonth] = useState(initial?.month || new Date().getMonth() + 1)
  const [day, setDay] = useState(initial?.day || null)
  const [year, setYear] = useState(initial?.year ? String(initial.year) : '')
  const [emoji, setEmoji] = useState(initial?.emoji || EMOJIS[0])
  const [photo, setPhoto] = useState(initial?.photo || null)
  const [photoError, setPhotoError] = useState('')

  const maxDay = DAYS_IN_MONTH[month - 1]
  const validYear = year === '' || (/^\d{4}$/.test(year) && +year > 1900 && +year <= new Date().getFullYear())
  const canSave = name.trim() && day && day <= maxDay && validYear

  async function pickPhoto(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setPhoto(await photoToDataUrl(file))
      setPhotoError('')
    } catch {
      setPhotoError("Couldn't read that photo, try another one")
    }
  }

  return (
    <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.form
        className="modal person-form px-border"
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault()
          if (canSave) onSave({ name: name.trim(), month, day, year: year ? +year : null, emoji, photo })
        }}
      >
        <p className="modal-title">{initial ? 'EDIT BIRTHDAY' : 'NEW BIRTHDAY'} 🎂</p>

        <div className="pf-avatar">
          <Avatar person={{ id: initial?.id || 0, emoji, photo }} size={64} />
          <label className="px-chip photo-chip">
            📷 {photo ? 'change photo' : 'add photo'}
            <input type="file" accept="image/*" onChange={pickPhoto} />
          </label>
          {photo && <button type="button" className="link-btn" onClick={() => setPhoto(null)}>use emoji</button>}
        </div>
        {photoError && <p className="form-error">{photoError}</p>}
        {!photo && (
          <div className="emoji-grid">
            {EMOJIS.map((e) => (
              <button type="button" key={e} className={emoji === e ? 'on' : ''} onClick={() => setEmoji(e)}>{e}</button>
            ))}
          </div>
        )}

        <input className="pf-name" autoFocus={!initial} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="Their name" />

        <span className="nq-label">MONTH</span>
        <div className="month-grid">
          {MONTHS.map((m, i) => (
            <button type="button" key={m} className={`px-chip ${month === i + 1 ? 'on' : ''}`} onClick={() => setMonth(i + 1)}>{m}</button>
          ))}
        </div>
        <span className="nq-label">DAY</span>
        <div className="day-grid">
          {Array.from({ length: maxDay }, (_, i) => i + 1).map((d) => (
            <button type="button" key={d} className={day === d ? 'on' : ''} onClick={() => setDay(d)}>{d}</button>
          ))}
        </div>

        <input
          className="pf-year"
          inputMode="numeric"
          value={year}
          onChange={(e) => setYear(e.target.value.replace(/\D/g, '').slice(0, 4))}
          placeholder="birth year (optional, shows their age)"
        />
        {!validYear && <p className="form-error">Year should look like 2004</p>}

        <div className="nq-actions">
          {onDelete && <button type="button" className="link-btn danger" onClick={onDelete}>delete</button>}
          <button type="button" className="link-btn" onClick={onClose}>cancel</button>
          <button type="submit" className="px-btn" disabled={!canSave}>SAVE</button>
        </div>
      </motion.form>
    </motion.div>
  )
}

/* ---------------- calendar ---------------- */

function Calendar({ birthdays, onEdit }) {
  const now = new Date()
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() })
  const [picked, setPicked] = useState(null)

  const first = new Date(view.y, view.m, 1)
  const lead = (first.getDay() + 6) % 7
  const daysIn = new Date(view.y, view.m + 1, 0).getDate()
  const onDay = (d) => birthdays.filter((p) => {
    const c = celebrationDate(p, view.y)
    return c.getMonth() === view.m && c.getDate() === d
  })
  const isToday = (d) => view.y === now.getFullYear() && view.m === now.getMonth() && d === now.getDate()

  function shift(delta) {
    const d = new Date(view.y, view.m + delta, 1)
    setView({ y: d.getFullYear(), m: d.getMonth() })
    setPicked(null)
  }

  const pickedPeople = picked ? onDay(picked) : []

  return (
    <Win title="CALENDAR" tone="blue" className="bday-cal">
      <div className="cal-head">
        <button className="px-chip" onClick={() => shift(-1)} aria-label="Previous month">◀</button>
        <span>{first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }).toUpperCase()}</span>
        <button className="px-chip" onClick={() => shift(1)} aria-label="Next month">▶</button>
      </div>
      <div className="cal-grid">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} className="cal-dow">{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`l${i}`} />)}
        {Array.from({ length: daysIn }, (_, i) => i + 1).map((d) => {
          const people = onDay(d)
          return (
            <button
              key={d}
              className={`cal-day ${people.length ? 'has' : ''} ${isToday(d) ? 'today' : ''} ${picked === d ? 'picked' : ''}`}
              onClick={() => setPicked(picked === d ? null : d)}
            >
              {d}
              {people.length > 0 && <i>{people.length > 1 ? '🎂' : people[0].photo ? '🎂' : people[0].emoji}</i>}
            </button>
          )
        })}
      </div>
      <AnimatePresence mode="wait">
        {picked && (
          <motion.div key={picked} className="cal-picked px-border" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {pickedPeople.length === 0
              ? <span>No birthdays on {picked} {MONTHS[view.m]}</span>
              : pickedPeople.map((p) => (
                <button key={p.id} className="cal-person" onClick={() => onEdit(p)}>
                  <Avatar person={p} size={28} /> {p.name}
                  {turningAge(p, view.y) != null && <small> · turns {turningAge(p, view.y)}</small>}
                </button>
              ))}
          </motion.div>
        )}
      </AnimatePresence>
    </Win>
  )
}

/* ---------------- timeline ---------------- */

function groupPeople(birthdays) {
  const groups = { recent: [], today: [], week: [], month: [], later: [] }
  for (const p of birthdays) {
    const next = nextOccurrence(p)
    const last = lastOccurrence(p)
    if (next.days !== 0 && last.since <= 7) {
      groups.recent.push({ p, since: last.since, next, year: last.year })
      continue
    }
    if (next.days === 0) groups.today.push({ p, next })
    else if (next.days <= 7) groups.week.push({ p, next })
    else if (next.days <= 31) groups.month.push({ p, next })
    else groups.later.push({ p, next })
  }
  for (const g of Object.values(groups)) g.sort((a, b) => a.next.days - b.next.days)
  groups.recent.sort((a, b) => a.since - b.since)
  return groups
}

function Row({ p, next, since, year: pastYear, setBirthdays, onEdit }) {
  const [pop, setPop] = useState(0)
  const isToday = next.days === 0 && since == null
  const showWish = isToday || since != null
  const year = since != null ? pastYear : next.year
  const wished = wishedFor(p, year)
  const age = turningAge(p, year)

  function toggleWish() {
    markWished(setBirthdays, p, year, !wished)
    if (!wished) setPop((n) => n + 1)
  }

  return (
    <motion.li layout className={`bday-row px-border ${isToday ? 'is-today' : ''}`}>
      {pop > 0 && <XpPop key={pop} amount={WISH_XP} />}
      <button className="bday-main" onClick={() => onEdit(p)}>
        <Avatar person={p} />
        <span className="bday-text">
          <b>
            {p.name}
            {next.days === 1 && since == null && <span className="tomorrow-tag">TOMORROW</span>}
          </b>
          <small>{fmtDate(p, year)}{age != null && ` · ${since != null ? 'turned' : 'turns'} ${age}`}</small>
        </span>
      </button>
      {showWish && (
        <button className={`wish-btn ${wished ? 'on' : ''}`} onClick={toggleWish}>
          {wished ? 'wished ✓' : 'wish them!'}
        </button>
      )}
      <span className="bday-count">
        {since != null
          ? <><b>{since}</b><small>{since === 1 ? 'day ago' : 'days ago'}</small></>
          : isToday
            ? <><b className="party">🎉</b><small>today!</small></>
            : <><b>{next.days}</b><small>{next.days === 1 ? 'day left' : 'days left'}</small></>}
      </span>
    </motion.li>
  )
}

function Timeline({ birthdays, setBirthdays, onEdit, onAdd }) {
  const g = groupPeople(birthdays)
  const laterByMonth = {}
  for (const item of g.later) {
    const key = item.next.when.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    ;(laterByMonth[key] ||= []).push(item)
  }
  const sections = [
    ['RECENT', g.recent],
    ['TODAY', g.today],
    ['THIS WEEK', g.week],
    ['THIS MONTH', g.month],
    ...Object.entries(laterByMonth).map(([k, v]) => [k.toUpperCase(), v]),
  ].filter(([, items]) => items.length)

  return (
    <Win title="BIRTHDAYS" tone="pink" className="bday-list" extra={<button className="px-btn small" onClick={onAdd}>+ ADD</button>}>
      {birthdays.length === 0 && <p className="empty">No birthdays yet. Tap <b>+ ADD</b> for your friends and family 🎂</p>}
      {sections.map(([title, items]) => (
        <section key={title}>
          <h3 className="bday-sec">{title}</h3>
          <ul className="bday-rows">
            {items.map((item) => (
              <Row key={`${title}-${item.p.id}`} {...item} setBirthdays={setBirthdays} onEdit={onEdit} />
            ))}
          </ul>
        </section>
      ))}
    </Win>
  )
}

/* ---------------- page ---------------- */

export default function BirthdaysPage({ onHome, birthdays, setBirthdays }) {
  const [editing, setEditing] = useState(null) // null | 'new' | person

  function save(data) {
    if (editing === 'new') setBirthdays((all) => [...all, { ...data, id: Date.now(), wished: {} }])
    else setBirthdays((all) => all.map((p) => (p.id === editing.id ? { ...p, ...data } : p)))
    setEditing(null)
  }

  function remove() {
    if (!window.confirm(`Delete ${editing.name}'s birthday?`)) return
    setBirthdays((all) => all.filter((p) => p.id !== editing.id))
    setEditing(null)
  }

  return (
    <div className="bday-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">BIRTHDAYS</h1>
      </header>
      <div className="bday-grid">
        <Calendar birthdays={birthdays} onEdit={setEditing} />
        <Timeline birthdays={birthdays} setBirthdays={setBirthdays} onEdit={setEditing} onAdd={() => setEditing('new')} />
      </div>
      <AnimatePresence>
        {editing && (
          <PersonForm
            key={editing === 'new' ? 'new' : editing.id}
            initial={editing === 'new' ? null : editing}
            onSave={save}
            onDelete={editing === 'new' ? null : remove}
            onClose={() => setEditing(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
