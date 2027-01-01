import { dayKey } from './store'

export const WISH_XP = 10
const DAY_MS = 86_400_000

function isLeap(y) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
}

// The date someone celebrates in a given year (Feb 29 falls back to Feb 28).
export function celebrationDate(person, year) {
  const day = person.month === 2 && person.day === 29 && !isLeap(year) ? 28 : person.day
  return new Date(year, person.month - 1, day)
}

function startOfToday() {
  const n = new Date()
  return new Date(n.getFullYear(), n.getMonth(), n.getDate())
}

// Days until the next birthday (0 = today), plus the year it happens in.
export function nextOccurrence(person) {
  const today = startOfToday()
  let year = today.getFullYear()
  let when = celebrationDate(person, year)
  if (when < today) when = celebrationDate(person, ++year)
  return { when, year, days: Math.round((when - today) / DAY_MS) }
}

// The most recent birthday before today (could be last year, e.g. Dec 28 seen on Jan 1).
export function lastOccurrence(person) {
  const today = startOfToday()
  let year = today.getFullYear()
  let when = celebrationDate(person, year)
  if (when >= today) when = celebrationDate(person, --year)
  return { when, year, since: Math.round((today - when) / DAY_MS) }
}

export function turningAge(person, year) {
  return person.year ? year - person.year : null
}

// Wishes are saved per celebration year, so a late wish still lands on the right birthday.
export function wishedFor(person, year) {
  return Boolean(person.wished?.[year])
}

export function wishXp(birthdays) {
  return birthdays.reduce((sum, p) => sum + Object.keys(p.wished || {}).length * WISH_XP, 0)
}

export function wishDays(birthdays) {
  return birthdays.flatMap((p) => Object.values(p.wished || {}))
}

export function todayAndTomorrow(birthdays) {
  const today = []
  const tomorrow = []
  for (const p of birthdays) {
    const { days } = nextOccurrence(p)
    if (days === 0) today.push(p)
    if (days === 1) tomorrow.push(p)
  }
  return { today, tomorrow }
}

export function markWished(setBirthdays, person, year, on) {
  setBirthdays((all) =>
    all.map((p) => {
      if (p.id !== person.id) return p
      const wished = { ...(p.wished || {}) }
      if (on) wished[year] = dayKey()
      else delete wished[year]
      return { ...p, wished }
    }),
  )
}

// Shrinks a photo to a small square so it fits in on-device storage.
export function photoToDataUrl(file, size = 160) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const side = Math.min(img.width, img.height)
      canvas
        .getContext('2d')
        .drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size)
      URL.revokeObjectURL(img.src)
      resolve(canvas.toDataURL('image/jpeg', 0.8))
    }
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}
