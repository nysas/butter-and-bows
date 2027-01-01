import { dayKey, shiftDay } from './store'

export const DEFAULT_CYCLE = 28
export const DEFAULT_PERIOD = 5
export const PMS_DAYS = 5
const DAY_MS = 86_400_000

function toDate(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function daysBetween(a, b) {
  return Math.round((toDate(b) - toDate(a)) / DAY_MS)
}

function average(nums, fallback) {
  return nums.length ? Math.round(nums.reduce((s, n) => s + n, 0) / nums.length) : fallback
}

export function sortedPeriods(periods) {
  return [...periods].sort((a, b) => a.start.localeCompare(b.start))
}

// Learns from the last few cycles; ignores gaps that look like a missed log.
export function cycleLength(periods) {
  const starts = sortedPeriods(periods).map((p) => p.start)
  const gaps = starts.slice(1).map((s, i) => daysBetween(starts[i], s)).filter((g) => g >= 18 && g <= 45)
  return average(gaps.slice(-6), DEFAULT_CYCLE)
}

export function periodLength(periods) {
  const lens = periods.filter((p) => p.end).map((p) => daysBetween(p.start, p.end) + 1).filter((l) => l >= 1 && l <= 12)
  return average(lens.slice(-6), DEFAULT_PERIOD)
}

export function cycleStatus(periods, today = dayKey()) {
  const sorted = sortedPeriods(periods).filter((p) => p.start <= today)
  const last = sorted[sorted.length - 1]
  if (!last) return null
  const cycle = cycleLength(periods)
  const length = periodLength(periods)
  const day = daysBetween(last.start, today) + 1
  // An unended period counts as ongoing for up to 12 days (after that it was probably just not ended).
  const onPeriod = last.end ? last.end >= today : day <= 12
  const nextStart = shiftDay(last.start, cycle)
  const daysUntil = daysBetween(today, nextStart)
  let phase = 'between'
  if (onPeriod) phase = 'period'
  else if (daysUntil < 0) phase = 'late'
  else if (daysUntil <= PMS_DAYS) phase = 'pms'
  return { last, cycle, length, day, ongoing: onPeriod, nextStart, daysUntil, phase }
}

// Home heads-up: 2 days before the predicted start, until it begins.
export function periodHeadsUp(periods) {
  const s = cycleStatus(periods)
  if (!s || s.phase === 'period' || s.daysUntil > 2 || s.daysUntil < 0) return null
  return s.daysUntil
}
