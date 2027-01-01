import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Girl } from './Characters'
import { Burst } from './Effects'
import { dayKey, useStored } from '../store'

const MOODS = ['🥰', '😊', '😌', '🥲', '😴']
const IDEAS = [
  'Good coffee ☕',
  'Cuddled a pet 🐾',
  'Productive day 💪',
  'Laughed a lot 😂',
  'Treated myself 🎀',
  'Lovely weather ☀️',
  'Talked to someone I love 📞',
  'Ate something yummy 🍓',
]

export default function GoodThing() {
  const today = dayKey()
  const [journal, setJournal] = useStored('goodThings', {})
  const entry = journal[today] || {}
  const [burst, setBurst] = useState(0)

  function save(patch) {
    setJournal((j) => ({ ...j, [today]: { ...(j[today] || {}), ...patch } }))
  }

  function pickIdea(idea) {
    save({ text: idea })
    setBurst((b) => b + 1)
  }

  const saved = Boolean(entry.text)
  const girlMood = saved ? 'excited' : entry.mood ? 'happy' : 'calm'

  return (
    <section className="card good-thing">
      <header className="card-head">
        <h2>One good thing today</h2>
        <span className="pill">{saved ? 'saved 💗' : 'tap, no typing needed'}</span>
      </header>

      <div className="good-body">
        <div className={`girl-wrap ${saved ? 'cheer' : ''}`}>
          {burst > 0 && <Burst key={burst} symbols={['💗', '✨', '🌸']} />}
          <Girl mood={girlMood} />
        </div>

        <div className="good-controls">
          <div className="moods" role="group" aria-label="How was today?">
            {MOODS.map((m) => (
              <motion.button
                key={m}
                className={`mood ${entry.mood === m ? 'on' : ''}`}
                onClick={() => save({ mood: m })}
                whileTap={{ scale: 0.8 }}
                whileHover={{ scale: 1.15, rotate: 8 }}
              >
                {m}
              </motion.button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {saved ? (
              <motion.div
                key="saved"
                className="good-saved"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <p>“{entry.text}” {entry.mood}</p>
                <button className="link-btn" onClick={() => save({ text: '' })}>change</button>
              </motion.div>
            ) : (
              <motion.div key="pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="chips">
                  {IDEAS.map((idea) => (
                    <motion.button key={idea} className="chip" onClick={() => pickIdea(idea)} whileTap={{ scale: 0.9 }}>
                      {idea}
                    </motion.button>
                  ))}
                </div>
                <form
                  className="tiny-write"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const text = new FormData(e.currentTarget).get('text').trim()
                    if (text) pickIdea(text)
                  }}
                >
                  <input name="text" maxLength={80} placeholder="…or write a few words" />
                  <button type="submit">save</button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
