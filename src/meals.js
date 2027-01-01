import { dayKey } from './store'

export const MEAL_XP = 5

export const TABS = [
  { id: 'breakfast', label: 'BREAKFAST', tone: 'pink' },
  { id: 'meals', label: 'MEALS', tone: 'butter' },
  { id: 'sweets', label: 'SWEETS', tone: 'blue' },
  { id: 'drinks', label: 'DRINKS', tone: 'latte' },
]

export const SLOTS = [
  { id: 'breakfast', label: 'Breakfast', icon: '🥞' },
  { id: 'lunch', label: 'Lunch', icon: '🥗' },
  { id: 'dinner', label: 'Dinner', icon: '🍽️' },
  { id: 'snacks', label: 'Snacks', icon: '🍪' },
]

export const FOOD_CHIPS = [
  ['🥞', 'Pancakes'], ['🍳', 'Eggs'], ['🥣', 'Cereal'], ['🍞', 'Toast'],
  ['🫓', 'Roti'], ['🍲', 'Dal'], ['🍛', 'Rice & curry'], ['🥗', 'Salad'],
  ['🍜', 'Noodles'], ['🍝', 'Pasta'], ['🍕', 'Pizza'], ['🥪', 'Sandwich'],
  ['🍓', 'Fruit'], ['🍪', 'Cookies'], ['🧋', 'Boba'], ['☕', 'Coffee'],
]

export function mealsFor(record = {}) {
  return record.meals || {}
}

export function filledSlots(record) {
  const meals = mealsFor(record)
  return SLOTS.filter((s) => meals[s.id]?.length).length
}

export function addMealItem(setHistory, slot, item) {
  const today = dayKey()
  setHistory((h) => {
    const rec = h[today] || {}
    const meals = mealsFor(rec)
    return { ...h, [today]: { ...rec, meals: { ...meals, [slot]: [...(meals[slot] || []), { ...item, id: Date.now() }] } } }
  })
}

export function removeMealItem(setHistory, slot, id) {
  const today = dayKey()
  setHistory((h) => {
    const rec = h[today] || {}
    const meals = mealsFor(rec)
    return { ...h, [today]: { ...rec, meals: { ...meals, [slot]: (meals[slot] || []).filter((i) => i.id !== id) } } }
  })
}

// Finds a timer in a step like "bake for 18 min" or "simmer 1 hour".
export function stepTimer(text) {
  const m = text.match(/(\d+)\s*(min|mins|minute|minutes|hr|hrs|hour|hours)\b/i)
  if (!m) return null
  return /^h/i.test(m[2]) ? +m[1] * 60 : +m[1]
}
