import { useMemo } from 'react'

// Twinkling pixel sparkles scattered over the whole page.
export function Glitter({ count = 30 }) {
  const dots = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: [4, 6, 8][i % 3],
        delay: Math.random() * 4,
        color: ['#ffffff', '#fbeaa8', '#ee8aa5', '#cfe4f7'][i % 4],
      })),
    [count],
  )
  return (
    <div className="glitter" aria-hidden="true">
      {dots.map((d) => (
        <span
          key={d.id}
          style={{ left: `${d.left}%`, top: `${d.top}%`, width: d.size, height: d.size, color: d.color, animationDelay: `${d.delay}s` }}
        />
      ))}
    </div>
  )
}

// Floating "+20 XP". Re-mount (change `key`) to replay.
export function XpPop({ amount }) {
  return <span className="xp-pop" aria-hidden="true">+{amount} XP</span>
}

// Pixel fireworks: square sparks flying out from a point.
export function Fireworks() {
  const sparks = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => {
        const burst = i % 3
        const angle = (i / 12) * Math.PI * 2
        const dist = 60 + Math.random() * 50
        return {
          id: i,
          left: [25, 50, 75][burst],
          top: [30, 20, 34][burst],
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          color: ['#ee8aa5', '#fbeaa8', '#7fb2e0', '#ffffff'][i % 4],
          delay: burst * 0.25,
        }
      }),
    [],
  )
  return (
    <div className="fireworks" aria-hidden="true">
      {sparks.map((s) => (
        <span
          key={s.id}
          style={{ left: `${s.left}%`, top: `${s.top}%`, background: s.color, '--x': `${s.x}px`, '--y': `${s.y}px`, animationDelay: `${s.delay}s` }}
        />
      ))}
    </div>
  )
}
