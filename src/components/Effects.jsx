import { useMemo } from 'react'

// Twinkling glitter scattered over the whole page.
export function Glitter({ count = 38 }) {
  const dots = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 4 + Math.random() * 9,
        delay: Math.random() * 6,
        duration: 2.5 + Math.random() * 3,
        hue: ['#f7b8c8', '#fbe7a1', '#bcd9f2', '#fff', '#e7c6a8'][i % 5],
      })),
    [count],
  )
  return (
    <div className="glitter" aria-hidden="true">
      {dots.map((d) => (
        <span
          key={d.id}
          style={{
            left: `${d.left}%`,
            top: `${d.top}%`,
            width: d.size,
            height: d.size,
            background: d.hue,
            animationDelay: `${d.delay}s`,
            animationDuration: `${d.duration}s`,
          }}
        />
      ))}
    </div>
  )
}

// One-shot burst of hearts and sparkles. Re-mount (change `key`) to replay.
export function Burst({ symbols = ['💖', '✨', '🎀', '⭐'] }) {
  const bits = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.4
        const dist = 40 + Math.random() * 40
        return {
          id: i,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 20,
          rot: Math.random() * 180 - 90,
          s: symbols[i % symbols.length],
        }
      }),
    [symbols],
  )
  return (
    <div className="burst" aria-hidden="true">
      {bits.map((b) => (
        <span key={b.id} style={{ '--x': `${b.x}px`, '--y': `${b.y}px`, '--r': `${b.rot}deg` }}>
          {b.s}
        </span>
      ))}
    </div>
  )
}
