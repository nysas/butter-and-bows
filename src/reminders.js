import { useEffect } from 'react'
import { dayKey } from './store'

export const SNOOZE_MIN = 10
export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function daysInMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

// Is this reminder scheduled on the given day?
export function scheduledOn(r, date = new Date()) {
  const key = dayKey(date)
  switch (r.repeat) {
    case 'once': return r.date === key
    case 'daily': return true
    case 'weekdays': return (r.weekdays || []).includes(date.getDay())
    case 'monthly': return date.getDate() === Math.min(r.monthDay, daysInMonth(date))
    default: return false
  }
}

export function occurrenceKey(r, date = new Date()) {
  return `${dayKey(date)}T${r.time}`
}

function minutesOf(time) {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

// Due = scheduled today, its time has passed, and it hasn't been marked done.
export function isDueNow(r, now = new Date()) {
  if (!r.enabled || !scheduledOn(r, now)) return false
  if (now.getHours() * 60 + now.getMinutes() < minutesOf(r.time)) return false
  return !r.doneFor?.[occurrenceKey(r, now)]
}

export function dueReminders(reminders, now = new Date()) {
  return reminders.filter((r) => isDueNow(r, now) && !(r.snoozeUntil && r.snoozeUntil > now.getTime()))
}

export function repeatText(r) {
  switch (r.repeat) {
    case 'once': {
      const [y, m, d] = r.date.split('-').map(Number)
      return `once · ${new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}`
    }
    case 'daily': return 'every day'
    case 'weekdays': return (r.weekdays || []).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => WEEKDAY_SHORT[d]).join(' · ') || 'no days picked'
    case 'monthly': return `${r.monthDay}${ordinal(r.monthDay)} of every month`
    default: return ''
  }
}

function ordinal(n) {
  if (n % 100 >= 11 && n % 100 <= 13) return 'th'
  return { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'
}

export function markDone(setReminders, r) {
  const key = occurrenceKey(r)
  setReminders((all) => all.map((x) => (x.id === r.id ? { ...x, doneFor: { ...(x.doneFor || {}), [key]: true }, snoozeUntil: null } : x)))
}

export function snooze(setReminders, r) {
  const until = Date.now() + SNOOZE_MIN * 60_000
  setReminders((all) => all.map((x) => (x.id === r.id ? { ...x, snoozeUntil: until, notifiedFor: null } : x)))
}

// Checks every 20s while the app is open; sends one browser notification per ring.
export function useReminderTicker(reminders, setReminders, onTick) {
  useEffect(() => {
    function check() {
      const now = new Date()
      const due = dueReminders(reminders, now)
      onTick(now)
      const fresh = due.filter((r) => r.notifiedFor !== occurrenceKey(r, now))
      if (!fresh.length) return
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        for (const r of fresh) {
          try {
            new Notification(`${r.emoji} ${r.title}`, { body: `Reminder · ${r.time}`, icon: '/bow.svg', tag: `bnb-${r.id}` })
          } catch {
            // Some browsers only allow notifications from a service worker; the in-app pop-up still shows.
          }
        }
      }
      const keys = Object.fromEntries(fresh.map((r) => [r.id, occurrenceKey(r, now)]))
      setReminders((all) => all.map((x) => (keys[x.id] ? { ...x, notifiedFor: keys[x.id] } : x)))
    }
    check()
    const t = setInterval(check, 20_000)
    return () => clearInterval(t)
  }, [reminders, setReminders, onTick])
}
