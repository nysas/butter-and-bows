import { dayKey, shiftDay } from './store'

export const TODO_XP = 5

export const TODO_CATS = [
  { id: 'home', label: 'HOME', icon: '🏠', tone: 'pink' },
  { id: 'shopping', label: 'SHOPPING', icon: '🛒', tone: 'butter' },
  { id: 'me', label: 'ME', icon: '💖', tone: 'blue' },
]

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function mondayOf(key) {
  const [y, m, d] = key.split('-').map(Number)
  return shiftDay(key, -((new Date(y, m - 1, d).getDay() + 6) % 7))
}

// Repeating tasks are done once per period: each day for daily, each week for weekly.
export function periodKey(todo, today = dayKey()) {
  if (todo.repeat === 'daily') return today
  if (todo.repeat === 'weekly') return mondayOf(today)
  return null
}

export function isDoneNow(todo) {
  const period = periodKey(todo)
  return period ? Boolean(todo.doneFor?.[period]) : Boolean(todo.done)
}

// The date a task is due right now (weekly = this week's chosen weekday).
export function dueNow(todo) {
  const today = dayKey()
  if (todo.repeat === 'daily') return today
  if (todo.repeat === 'weekly') return shiftDay(mondayOf(today), (todo.weekday + 6) % 7)
  return todo.due || null
}

export function toggleTodo(setTodos, todo) {
  const today = dayKey()
  const period = periodKey(todo)
  setTodos((all) =>
    all.map((t) => {
      if (t.id !== todo.id) return t
      if (period) {
        const doneFor = { ...(t.doneFor || {}) }
        if (doneFor[period]) delete doneFor[period]
        else doneFor[period] = today
        return { ...t, doneFor }
      }
      return t.done ? { ...t, done: false, doneOn: null } : { ...t, done: true, doneOn: today }
    }),
  )
}

// One-off tasks finished on an earlier day are tucked away (they still count for XP).
export function visible(todo) {
  return todo.repeat !== 'none' || !todo.done || todo.doneOn === dayKey()
}

export function todoDoneDays(todos) {
  return todos.flatMap((t) => (t.repeat !== 'none' ? Object.values(t.doneFor || {}) : t.done && t.doneOn ? [t.doneOn] : []))
}

export function todoXp(todos) {
  return todoDoneDays(todos).length * TODO_XP
}
