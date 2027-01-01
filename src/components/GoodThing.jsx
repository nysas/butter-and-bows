import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sprite, Win } from './Pixel'
import { XpPop } from './Effects'
import { XP } from '../game'
import { dayKey } from '../store'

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

export default function GoodThing({ journal, setJournal }) {
  const today = dayKey()
  const entry = journal[today] || {}
  const [pop, setPop] = useState(0)

  function save(patch) {
    setJournal((j) => ({ ...j, [today]: { ...(j[today] || {}), ...patch } }))
  }

  function saveText(text) {
    save({ text })
    setPop((p) => p + 1)
  }

  const saved = Boolean(entry.text)

  return (
    <Win title="ONE GOOD THING" tone="butter" className="good-thing" extra={<span className="px-pill">{saved ? 'saved ♥' : 'no typing needed'}</span>}>
      <div className="good-body">
        <div className={`good-girl ${saved ? 'cheer' : ''}`}>
          {pop > 0 && <XpPop key={pop} amount={XP.journal} />}
          <Sprite name="girl" scale={4} />
        </div>
        <div className="good-controls">
          <div className="moods" role="group" aria-label="How was today?">
            {MOODS.map((m) => (
              <motion.button
                key={m}
                className={`mood px-border ${entry.mood === m ? 'on' : ''}`}
                onClick={() => save({ mood: m })}
                whileTap={{ scale: 0.8 }}
              >
                {m}
              </motion.button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            {saved ? (
              <motion.div key="saved" className="good-saved px-border" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <p>“{entry.text}” {entry.mood}</p>
                <button className="link-btn" onClick={() => save({ text: '' })}>change</button>
              </motion.div>
            ) : (
              <motion.div key="pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="chips">
                  {IDEAS.map((idea) => (
                    <motion.button key={idea} className="chip" onClick={() => saveText(idea)} whileTap={{ scale: 0.9 }}>
                      {idea}
                    </motion.button>
                  ))}
                </div>
                <form
                  className="tiny-write"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const text = new FormData(e.currentTarget).get('text').trim()
                    if (text) saveText(text)
                  }}
                >
                  <input name="text" maxLength={80} placeholder="…or write a few words" />
                  <button type="submit" className="px-btn">SAVE</button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Win>
  )
}
