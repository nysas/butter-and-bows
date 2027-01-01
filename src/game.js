import { PROFILE, dayKey, shiftDay } from './store'
import { waterMl } from './water'
import { wishDays, wishXp } from './birthdays'
import { MEAL_XP, filledSlots } from './meals'
import { todoDoneDays, todoXp } from './todos'
import { workoutCount } from './exercise'
import { visionDays, visionXp } from './vision'

// Water: +5 XP per 250 ml (so +2 for 100 ml, +10 for 500 ml).
export const XP = { habit: 20, per250ml: 5, journal: 10 }
const CHECK_HABITS = ['skinAM', 'skinPM', 'reading', 'exercise']

// Exercise earns XP per workout; the other daily habits once each.
function dayXp(record = {}, note) {
  const ticked = CHECK_HABITS.filter((id) => id !== 'exercise' && record[id]).length
  return (
    (ticked + workoutCount(record)) * XP.habit +
    Math.round((waterMl(record) / 250) * XP.per250ml) +
    (note?.text ? XP.journal : 0) +
    filledSlots(record) * MEAL_XP
  )
}

function active(record = {}, note, workDays) {
  return (
    waterMl(record) > 0 ||
    CHECK_HABITS.some((id) => record[id]) ||
    Boolean(record.hairOil) ||
    filledSlots(record) > 0 ||
    Boolean(note?.text) ||
    workDays.has(record.__day)
  )
}

// Quests award the XP chosen for them once they're ticked done.
export function totalXp(history, journal, quests = [], birthdays = [], todos = [], books = [], vision) {
  const days = new Set([...Object.keys(history), ...Object.keys(journal)])
  let xp = 0
  for (const d of days) xp += dayXp(history[d], journal[d])
  for (const q of quests) if (q.done) xp += q.xp
  // Finished books: +50 each.
  return xp + wishXp(birthdays) + todoXp(todos) + books.filter((b) => b.status === 'done').length * 50 + visionXp(vision)
}

// Days with a focus session, a finished quest or to-do, a birthday wish or a logged spend count towards the streak too.
function activityDays(quests, sessions, birthdays, expenses, todos, vision) {
  const set = new Set([
    ...sessions.map((s) => s.date),
    ...wishDays(birthdays),
    ...expenses.map((e) => e.date),
    ...todoDoneDays(todos),
    ...visionDays(vision),
  ])
  for (const q of quests) if (q.done && q.doneOn) set.add(q.doneOn)
  return set
}

// Level = current day streak. Logging anything counts; a missed day resets it.
export function level(history, journal, quests = [], sessions = [], birthdays = [], expenses = [], todos = [], vision) {
  const workDays = activityDays(quests, sessions, birthdays, expenses, todos, vision)
  const isActive = (day) => active({ ...history[day], __day: day }, journal[day], workDays)
  const today = dayKey()
  let day = isActive(today) ? today : shiftDay(today, -1)
  let n = 0
  while (isActive(day)) {
    n += 1
    day = shiftDay(day, -1)
  }
  return n
}

// Today's self-care: water 40%, skincare AM 20%, skincare PM 20%, exercise 20%.
export function health(record = {}) {
  const water = Math.min(waterMl(record) / PROFILE.waterGoalMl, 1)
  return Math.round(water * 40 + (record.skinAM ? 20 : 0) + (record.skinPM ? 20 : 0) + (record.exercise ? 20 : 0))
}
