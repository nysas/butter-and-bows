import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

export const PAGES = [
  { id: 'water', label: 'Water', icon: '💧', tone: 'blue' },
  { id: 'cryometer', label: 'Cryometer', icon: '🥹', tone: 'pink' },
  { id: 'work', label: 'Work hours', icon: '⏳', tone: 'latte' },
  { id: 'vision', label: 'Vision board', icon: '🌈', tone: 'butter' },
  { id: 'reminders', label: 'Reminders', icon: '🔔', tone: 'pink' },
  { id: 'todo', label: 'To-do', icon: '📝', tone: 'blue' },
  { id: 'meals', label: 'Meals & recipes', icon: '🍓', tone: 'butter' },
  { id: 'reading', label: 'Reading', icon: '📚', tone: 'latte' },
  { id: 'skincare', label: 'Skincare', icon: '🧴', tone: 'pink' },
  { id: 'exercise', label: 'Exercise', icon: '🏃‍♀️', tone: 'blue' },
  { id: 'expenses', label: 'Expenses', icon: '👛', tone: 'butter' },
  { id: 'birthdays', label: 'Birthdays', icon: '🎂', tone: 'pink' },
  { id: 'journal', label: 'Good things', icon: '💌', tone: 'latte' },
]

export default function BubbleGrid() {
  const [toast, setToast] = useState(null)

  function open(page) {
    const id = Date.now()
    setToast({ id, text: `${page.icon} ${page.label} is coming soon — we'll design it together!` })
    setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 2200)
  }

  return (
    <section className="card bubbles-card">
      <header className="card-head">
        <h2>Where to, pretty?</h2>
        <span className="pill">{PAGES.length} pages</span>
      </header>
      <div className="bubbles">
        {PAGES.map((p, i) => (
          <motion.button
            key={p.id}
            className={`bubble tone-${p.tone}`}
            style={{ animationDelay: `${(i % 5) * -0.7}s` }}
            onClick={() => open(p)}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 + i * 0.04, type: 'spring', stiffness: 300, damping: 14 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.8 }}
          >
            <span className="bubble-icon">{p.icon}</span>
            <span className="bubble-label">{p.label}</span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="toast"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
