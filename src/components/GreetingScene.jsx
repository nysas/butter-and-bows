import { useEffect, useState } from 'react'
import { Koi } from './Characters'
import { PROFILE } from '../store'

function partOfDay(hour) {
  if (hour >= 5 && hour < 12) return { id: 'morning', hello: 'Good morning', icon: '☀️' }
  if (hour >= 12 && hour < 17) return { id: 'afternoon', hello: 'Good afternoon', icon: '🌤️' }
  if (hour >= 17 && hour < 20) return { id: 'evening', hello: 'Good evening', icon: '🌅' }
  return { id: 'night', hello: 'Good night', icon: '🌙' }
}

const KOI = [
  { color: '#f59a6b', spots: '#fff8f0', lane: 'a', speed: 14, delay: 0 },
  { color: '#f4a7bb', spots: '#fff', lane: 'b', speed: 18, delay: -6 },
  { color: '#e9b949', spots: '#fffaf0', lane: 'c', speed: 22, delay: -11 },
]

export default function GreetingScene() {
  const [now, setNow] = useState(new Date())
  const [ripples, setRipples] = useState([])
  const [excited, setExcited] = useState(false)

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(t)
  }, [])

  const part = partOfDay(now.getHours())
  const dateLabel = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
  const timeLabel = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })

  function tapPond(e) {
    const box = e.currentTarget.getBoundingClientRect()
    const id = Date.now()
    setRipples((r) => [...r, { id, x: e.clientX - box.left, y: e.clientY - box.top }])
    setTimeout(() => setRipples((r) => r.filter((p) => p.id !== id)), 1400)
    setExcited(true)
    setTimeout(() => setExcited(false), 1600)
  }

  return (
    <section className={`scene card sky-${part.id}`}>
      <div className="sky-deco" aria-hidden="true">
        <span className="sun-moon">{part.id === 'night' ? '🌙' : ''}</span>
        <span className="cloud c1" />
        <span className="cloud c2" />
        <span className="cloud c3" />
        {part.id === 'night' && <span className="stars" />}
      </div>

      <div className="scene-text">
        <p className="eyebrow">{dateLabel} · {timeLabel}</p>
        <h1>
          {part.hello},<br />
          <span className="shimmer">{PROFILE.name}</span> <span className="wave">{part.icon}</span>
        </h1>
        <p className="word">My word for 2027 is <em>Bloom</em> 🌸</p>
      </div>

      <div className={`pond ${excited ? 'excited' : ''}`} onClick={tapPond} role="button" aria-label="Koi pond, tap to make ripples">
        <span className="lily l1">🪷</span>
        <span className="lily l2">🌸</span>
        {KOI.map((k, i) => (
          <div
            key={i}
            className={`koi lane-${k.lane}`}
            style={{ animationDuration: `${k.speed}s`, animationDelay: `${k.delay}s` }}
          >
            <Koi color={k.color} spots={k.spots} />
          </div>
        ))}
        {ripples.map((r) => (
          <span key={r.id} className="ripple" style={{ left: r.x, top: r.y }} />
        ))}
        <span className="pond-hint">tap the pond</span>
      </div>
    </section>
  )
}
