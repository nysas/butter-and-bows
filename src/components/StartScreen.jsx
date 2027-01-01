import { useEffect, useState } from 'react'
import { Sprite } from './Pixel'
import { PROFILE } from '../store'

function hello(hour) {
  if (hour >= 5 && hour < 12) return 'GOOD MORNING'
  if (hour >= 12 && hour < 17) return 'GOOD AFTERNOON'
  if (hour >= 17 && hour < 21) return 'GOOD EVENING'
  return 'GOOD NIGHT'
}

const KOI = [
  { color: '#f59a6b', top: '18%', speed: 11, delay: 0 },
  { color: '#ee8aa5', top: '52%', speed: 15, delay: -5 },
  { color: '#e3bf4c', top: '34%', speed: 19, delay: -12 },
]

export default function StartScreen({ sleepy, sky = 'classic', extraKoi = [] }) {
  const [now, setNow] = useState(new Date())
  const [ripples, setRipples] = useState([])

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(t)
  }, [])

  function tapPond(e) {
    const box = e.currentTarget.getBoundingClientRect()
    const id = Date.now()
    setRipples((r) => [...r, { id, x: e.clientX - box.left, y: e.clientY - box.top }])
    setTimeout(() => setRipples((r) => r.filter((p) => p.id !== id)), 1000)
  }

  const date = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })
  const time = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  const mood = sleepy ? 'sleepy' : undefined

  return (
    <section className={`start px-border sky-${sky}`}>
      <span className="sky-deco-layer" aria-hidden="true" />
      <span className="px-cloud" style={{ top: 22, left: '6%' }} aria-hidden="true" />
      <span className="px-cloud small" style={{ top: 56, right: '10%', animationDelay: '-6s' }} aria-hidden="true" />
      <span className="px-star" style={{ top: 18, right: '28%' }} aria-hidden="true">✦</span>
      <span className="px-star" style={{ top: 90, left: '16%', animationDelay: '.6s' }} aria-hidden="true">✦</span>

      <div className="start-text">
        <p className="start-date">{date} · {time}</p>
        <h1>
          {hello(now.getHours())},<br />
          <span className="start-name">{PROFILE.name.toUpperCase()}</span>
        </h1>
        <p className="start-word">my word for 2027 is <em>{PROFILE.word}</em> 💅</p>
      </div>

      <div className="px-pond px-border tone-blue" onClick={tapPond} role="button" aria-label="Koi pond, tap to make ripples">
        {KOI.map((k, i) => (
          <div key={i} className="px-koi" style={{ top: k.top, animationDuration: `${k.speed}s`, animationDelay: `${k.delay}s` }}>
            <Sprite name="koi" scale={3} koiColor={k.color} />
          </div>
        ))}
        {extraKoi.map((k, i) => (
          <div key={k.id} className="px-koi" style={{ top: `${26 + i * 16}%`, animationDuration: `${13 + i * 3}s`, animationDelay: `${-3 - i * 4}s` }}>
            <Sprite name="koi" scale={3} koiColor={k.color} koiSpots={k.spots} />
          </div>
        ))}
        {ripples.map((r) => <span key={r.id} className="px-ripple" style={{ left: r.x, top: r.y }} />)}
        <span className="pond-hint">tap the pond</span>
      </div>

      <div className="start-ground" aria-hidden="true">
        <div className="start-girl"><Sprite name="girl" scale={4} mood={mood} className="hop" /></div>
        <div className="walker w-cat"><Sprite name="cat" scale={3} mood={mood} /></div>
        <div className="walker w-dog"><Sprite name="dog" scale={3} mood={mood} /></div>
        {sleepy && <span className="zzz">z z z</span>}
      </div>
    </section>
  )
}
