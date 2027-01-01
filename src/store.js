import { useEffect, useState } from 'react'

const PREFIX = 'bnb:'

export function dayKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function shiftDay(key, delta) {
  const [y, m, d] = key.split('-').map(Number)
  return dayKey(new Date(y, m - 1, d + delta))
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw == null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

// Saves to this device only. Each value lives under its own key.
export function useStored(key, fallback) {
  const [value, setValue] = useState(() => read(key, fallback))

  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
    } catch {
      // Storage can be blocked (private mode); the app keeps working in memory.
    }
  }, [key, value])

  return [value, setValue]
}

export const PROFILE = {
  name: 'Nysa',
  waterGoalMl: 3000,
  currency: '₹',
  word: 'slayy',
}
