import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Portal, Win } from './Pixel'
import { dayKey, shiftDay } from '../store'
import { WEEKDAY_SHORT, isDueNow, occurrenceKey, repeatText } from '../reminders'

const EMOJIS = ['🔔', '💊', '🌙', '🏠', '💧', '📞', '📚', '💸', '🎂', '🧴', '🐾', '✨']
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]

function Dial({ label, value, onUp, onDown }) {
  return (
    <div className="dial">
      <button type="button" className="dial-btn" onClick={onUp} aria-label={`${label} up`}>▲</button>
      <span className="dial-value">{value}</span>
      <button type="button" className="dial-btn" onClick={onDown} aria-label={`${label} down`}>▼</button>
      <span className="dial-label">{label}</span>
    </div>
  )
}

/* ---------------- form ---------------- */

function ReminderForm({ initial, onSave, onDelete, onClose }) {
  const [title, setTitle] = useState(initial?.title || '')
  const [emoji, setEmoji] = useState(initial?.emoji || EMOJIS[0])
  const [hour, setHour] = useState(initial ? +initial.time.split(':')[0] : 9)
  const [minute, setMinute] = useState(initial ? +initial.time.split(':')[1] : 0)
  const [repeat, setRepeat] = useState(initial?.repeat || 'daily')
  const [date, setDate] = useState(initial?.date || dayKey())
  const [weekdays, setWeekdays] = useState(initial?.weekdays || [1, 3, 5])
  const [monthDay, setMonthDay] = useState(initial?.monthDay || new Date().getDate())
  const canSave = title.trim() && (repeat !== 'weekdays' || weekdays.length)

  const pad = (n) => String(n).padStart(2, '0')
  const dateChips = [['Today', dayKey()], ['Tomorrow', shiftDay(dayKey(), 1)]]
  const pickedDate = !dateChips.some(([, v]) => v === date)

  return (
    <Portal>
      <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.form
          className="modal person-form px-border"
          initial={{ scale: 0.85, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          onSubmit={(e) => {
            e.preventDefault()
            if (canSave) onSave({ title: title.trim(), emoji, time: `${pad(hour)}:${pad(minute)}`, repeat, date, weekdays, monthDay })
          }}
        >
          <p className="modal-title">{initial ? 'EDIT REMINDER' : 'NEW REMINDER'} ⏰</p>
          <div className="emoji-grid small">
            {EMOJIS.map((e) => <button type="button" key={e} className={emoji === e ? 'on' : ''} onClick={() => setEmoji(e)}>{e}</button>)}
          </div>
          <input className="pf-name" autoFocus={!initial} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={50} placeholder="Remind me to…" />

          <div className="dials">
            <Dial label="HOUR" value={pad(hour)} onUp={() => setHour((h) => (h + 1) % 24)} onDown={() => setHour((h) => (h + 23) % 24)} />
            <span className="dial-colon">:</span>
            <Dial label="MIN" value={pad(minute)} onUp={() => setMinute((m) => (m + 5) % 60)} onDown={() => setMinute((m) => (m + 55) % 60)} />
          </div>

          <div className="nq-row"><span className="nq-label">REPEAT</span>
            {[['once', 'Once'], ['daily', 'Every day'], ['weekdays', 'Some days'], ['monthly', 'Monthly']].map(([id, label]) => (
              <button type="button" key={id} className={`px-chip ${repeat === id ? 'on' : ''}`} onClick={() => setRepeat(id)}>{label}</button>
            ))}
          </div>
          {repeat === 'once' && (
            <div className="nq-row"><span className="nq-label">ON</span>
              {dateChips.map(([label, value]) => <button type="button" key={label} className={`px-chip ${date === value ? 'on' : ''}`} onClick={() => setDate(value)}>{label}</button>)}
              <label className={`px-chip date-chip ${pickedDate ? 'on' : ''}`}>
                {pickedDate ? repeatText({ repeat: 'once', date }).replace('once · ', '') : '📅 pick'}
                <input type="date" value={date} min={dayKey()} onChange={(e) => e.target.value && setDate(e.target.value)} />
              </label>
            </div>
          )}
          {repeat === 'weekdays' && (
            <div className="nq-row"><span className="nq-label">DAYS</span>
              {WEEK_ORDER.map((d) => (
                <button
                  type="button"
                  key={d}
                  className={`px-chip ${weekdays.includes(d) ? 'on' : ''}`}
                  onClick={() => setWeekdays((w) => (w.includes(d) ? w.filter((x) => x !== d) : [...w, d]))}
                >
                  {WEEKDAY_SHORT[d]}
                </button>
              ))}
            </div>
          )}
          {repeat === 'monthly' && (
            <>
              <span className="nq-label">DAY OF THE MONTH</span>
              <div className="day-grid">
                {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                  <button type="button" key={d} className={monthDay === d ? 'on' : ''} onClick={() => setMonthDay(d)}>{d}</button>
                ))}
              </div>
            </>
          )}

          <div className="nq-actions">
            {onDelete && <button type="button" className="link-btn danger" onClick={onDelete}>delete</button>}
            <button type="button" className="link-btn" onClick={onClose}>cancel</button>
            <button type="submit" className="px-btn" disabled={!canSave}>SAVE</button>
          </div>
        </motion.form>
      </motion.div>
    </Portal>
  )
}

/* ---------------- page ---------------- */

function NotifySwitch() {
  const supported = typeof Notification !== 'undefined'
  const [perm, setPerm] = useState(supported ? Notification.permission : 'unsupported')

  if (perm === 'granted') return <p className="notify-note">🔔 browser notifications are on</p>
  if (perm === 'unsupported') return <p className="notify-note">this browser can&apos;t show notifications, so you&apos;ll get the in-app pop-up</p>
  if (perm === 'denied') return <p className="notify-note">notifications are blocked. Allow them in your browser&apos;s site settings to turn them on</p>
  return (
    <button className="px-btn small" onClick={() => Notification.requestPermission().then(setPerm)}>🔔 TURN ON NOTIFICATIONS</button>
  )
}

export default function RemindersPage({ onHome, reminders, setReminders }) {
  const [form, setForm] = useState(null) // null | 'new' | reminder
  const sorted = [...reminders].sort((a, b) => a.time.localeCompare(b.time))

  // A time that already passed today shouldn't ring the moment you save it.
  function skipPassed(r) {
    const passed = isDueNow({ ...r, enabled: true, doneFor: {} })
    return passed ? { ...r, doneFor: { ...(r.doneFor || {}), [occurrenceKey(r)]: true } } : r
  }

  function save(data) {
    if (form === 'new') setReminders((all) => [...all, skipPassed({ ...data, id: Date.now(), enabled: true, doneFor: {} })])
    else setReminders((all) => all.map((r) => (r.id === form.id ? skipPassed({ ...r, ...data, notifiedFor: null, snoozeUntil: null }) : r)))
    setForm(null)
  }

  function remove() {
    setReminders((all) => all.filter((r) => r.id !== form.id))
    setForm(null)
  }

  function toggle(r) {
    setReminders((all) => all.map((x) => (x.id === r.id ? { ...x, enabled: !x.enabled } : x)))
  }

  return (
    <div className="reminders-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">REMINDERS</h1>
      </header>
      <Win title="ALARM CLOCKS" tone="butter" className="alarms-win" extra={<button className="px-btn small" onClick={() => setForm('new')}>+ NEW</button>}>
        <div className="notify-row"><NotifySwitch /><span className="notify-note">reminders ring while the app is open</span></div>
        {sorted.length === 0 && <p className="empty">No reminders yet. Tap <b>+ NEW</b> to add one ⏰</p>}
        <ul className="alarms">
          <AnimatePresence initial={false}>
            {sorted.map((r) => {
              const ringing = isDueNow(r) && !(r.snoozeUntil && r.snoozeUntil > Date.now())
              return (
                <motion.li key={r.id} layout className={`alarm px-border ${r.enabled ? '' : 'off'}`} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }}>
                  <button className="alarm-main" onClick={() => setForm(r)}>
                    <span className={`alarm-clock ${ringing ? 'ringing' : ''}`}><span>{r.time}</span></span>
                    <span className="alarm-text">
                      <b>{r.emoji} {r.title}</b>
                      <small>{repeatText(r)}</small>
                    </span>
                  </button>
                  <button className={`px-switch ${r.enabled ? 'on' : ''}`} onClick={() => toggle(r)} role="switch" aria-checked={r.enabled} aria-label={`${r.title} ${r.enabled ? 'on' : 'off'}`}>
                    <span />
                  </button>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      </Win>
      <AnimatePresence>
        {form && (
          <ReminderForm
            key={form === 'new' ? 'new' : form.id}
            initial={form === 'new' ? null : form}
            onSave={save}
            onDelete={form === 'new' ? null : remove}
            onClose={() => setForm(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
