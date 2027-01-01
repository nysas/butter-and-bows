import { AnimatePresence, motion } from 'framer-motion'
import { Portal } from './Pixel'
import { SNOOZE_MIN, markDone, snooze } from '../reminders'

// Rings on any page: one due reminder at a time, until it's done or snoozed.
export function ReminderPopup({ due, setReminders }) {
  const r = due[0]
  return (
    <Portal>
      <AnimatePresence>
        {r && (
          <motion.div key={r.id} className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal reminder-pop px-border" initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
              <span className="alarm-clock ringing big"><span>{r.time}</span></span>
              <p className="modal-title">{r.emoji} {r.title}</p>
              {due.length > 1 && <p className="notify-note">+{due.length - 1} more waiting</p>}
              <div className="chip-row">
                <button className="px-btn ghost" onClick={() => snooze(setReminders, r)}>SNOOZE {SNOOZE_MIN}m</button>
                <button className="px-btn" onClick={() => markDone(setReminders, r)}>DONE ✓</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Portal>
  )
}

// Home: everything rung today and not done yet (including snoozed ones).
export function ReminderBanner({ pending, setReminders, onOpen }) {
  if (!pending.length) return null
  return (
    <motion.section className="bday-banner reminder-banner px-border" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
      {pending.map((r) => (
        <div key={r.id} className="banner-row">
          <span className="alarm-clock ringing mini" aria-hidden="true" />
          <button className="banner-text banner-link" onClick={onOpen}>
            <b>{r.emoji} {r.title}</b> <small>· {r.time}{r.snoozeUntil > Date.now() ? ' · snoozed' : ''}</small>
          </button>
          <button className="wish-btn" onClick={() => markDone(setReminders, r)}>done ✓</button>
        </div>
      ))}
    </motion.section>
  )
}
