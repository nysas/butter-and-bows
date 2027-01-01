import { PROFILE, dayKey, shiftDay } from './store'

export const DRINK_SIZES = [100, 250, 500]

// Each day's record keeps a list of drinks in ml. Older records counted 250 ml glasses in `water`.
export function waterMl(record = {}) {
  const drinks = record.drinks || []
  return drinks.reduce((sum, ml) => sum + ml, 0) + (record.water || 0) * 250
}

export function addDrink(setHistory, ml) {
  const today = dayKey()
  setHistory((h) => {
    const rec = h[today] || {}
    return { ...h, [today]: { ...rec, drinks: [...(rec.drinks || []), ml] } }
  })
}

export function undoDrink(setHistory) {
  const today = dayKey()
  setHistory((h) => {
    const rec = h[today] || {}
    if (rec.drinks?.length) return { ...h, [today]: { ...rec, drinks: rec.drinks.slice(0, -1) } }
    if (rec.water) return { ...h, [today]: { ...rec, water: rec.water - 1 } }
    return h
  })
}

export function hitGoal(record) {
  return waterMl(record) >= PROFILE.waterGoalMl
}

// Days in a row the goal was reached. Today only counts once it's reached.
export function waterStreak(history) {
  const today = dayKey()
  let day = hitGoal(history[today]) ? today : shiftDay(today, -1)
  let n = 0
  while (hitGoal(history[day])) {
    n += 1
    day = shiftDay(day, -1)
  }
  return n
}

export function fmtMl(ml) {
  return ml >= 1000 ? `${(ml / 1000).toFixed(ml % 1000 ? 2 : 0).replace(/(\.\d)0$/, '$1')} L` : `${ml} ml`
}
