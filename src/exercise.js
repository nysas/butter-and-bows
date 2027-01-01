import { dayKey, shiftDay } from './store'

export const WEEKLY_GOAL = 2

export const WORKOUTS = [
  { id: 'walk', label: 'WALK', icon: '🚶‍♀️' },
  { id: 'run', label: 'RUN', icon: '🏃‍♀️' },
  { id: 'yoga', label: 'YOGA', icon: '🧘‍♀️' },
  { id: 'pilates', label: 'PILATES', icon: '🤸‍♀️' },
  { id: 'dance', label: 'DANCE', icon: '💃' },
]
export const WORKOUT = Object.fromEntries(WORKOUTS.map((w) => [w.id, w]))
export const DURATIONS = [15, 30, 45, 60]

export function workoutsOn(record = {}) {
  return record.workouts || []
}

// How many workouts a day counts as (a Home tick without details counts as one).
export function workoutCount(record = {}) {
  return workoutsOn(record).length || (record.exercise ? 1 : 0)
}

export function weekDays() {
  const monday = shiftDay(dayKey(), -((new Date().getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, i) => shiftDay(monday, i))
}

export function weekWorkouts(history) {
  return weekDays().reduce((n, d) => n + workoutCount(history[d]), 0)
}

export function addWorkout(setHistory, day, workout) {
  setHistory((h) => {
    const rec = h[day] || {}
    return { ...h, [day]: { ...rec, workouts: [...workoutsOn(rec), { ...workout, id: Date.now() }], exercise: true } }
  })
}

export function removeWorkout(setHistory, day, id) {
  setHistory((h) => {
    const rec = h[day] || {}
    const workouts = workoutsOn(rec).filter((w) => w.id !== id)
    return { ...h, [day]: { ...rec, workouts, exercise: workouts.length > 0 } }
  })
}
