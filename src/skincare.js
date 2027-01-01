import { dayKey, shiftDay } from './store'

export const ROUTINES = {
  am: [
    { id: 'cleanser', name: 'Cleanser', icon: '🫧', color: '#f9c9d6', effect: 'foam' },
    { id: 'toner', name: 'Toner', icon: '💧', color: '#cfe4f7', effect: 'drops' },
    { id: 'serum', name: 'Serum', icon: '✨', color: '#fbeaa8', effect: 'sparkle' },
    { id: 'moisturiser', name: 'Moisturiser', icon: '🧴', color: '#fff8f1', effect: 'glow' },
    { id: 'sunscreen', name: 'Sunscreen', icon: '☀️', color: '#f3cf5f', effect: 'sun' },
  ],
  pm: [
    { id: 'cleanser', name: 'Cleanser', icon: '🫧', color: '#f9c9d6', effect: 'foam' },
    { id: 'moisturiser', name: 'Moisturiser', icon: '🧴', color: '#fff8f1', effect: 'glow' },
    { id: 'lipmask', name: 'Lip mask', icon: '💋', color: '#ee8aa5', effect: 'lips' },
  ],
}

const HOME_KEY = { am: 'skinAM', pm: 'skinPM' }
export const HAIR_OIL_PER_WEEK = 1

export function stepsDone(record = {}, time) {
  return record.skin?.[time] || {}
}

// Toggle one step; Home's Skincare AM/PM tick follows "every step done".
export function toggleStep(setHistory, time, stepId) {
  const today = dayKey()
  setHistory((h) => {
    const rec = h[today] || {}
    const steps = { ...stepsDone(rec, time), [stepId]: !stepsDone(rec, time)[stepId] }
    const allDone = ROUTINES[time].every((s) => steps[s.id])
    return { ...h, [today]: { ...rec, skin: { ...(rec.skin || {}), [time]: steps }, [HOME_KEY[time]]: allDone } }
  })
}

// Ticking on Home marks every step of that routine done (or undone).
export function setRoutine(setHistory, time, on) {
  const today = dayKey()
  setHistory((h) => {
    const rec = h[today] || {}
    const steps = Object.fromEntries(ROUTINES[time].map((s) => [s.id, on]))
    return { ...h, [today]: { ...rec, skin: { ...(rec.skin || {}), [time]: steps }, [HOME_KEY[time]]: on } }
  })
}

export function homeKeyToTime(key) {
  return key === 'skinAM' ? 'am' : key === 'skinPM' ? 'pm' : null
}

export function hairOilThisWeek(history) {
  const monday = shiftDay(dayKey(), -((new Date().getDay() + 6) % 7))
  let n = 0
  for (let i = 0; i < 7; i++) if (history[shiftDay(monday, i)]?.hairOil) n += 1
  return n
}

export function lastHairOil(history) {
  return Object.keys(history).filter((d) => history[d]?.hairOil).sort().pop() || null
}
