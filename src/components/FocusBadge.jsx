import { useEffect, useState } from 'react'
import { useStored } from '../store'

// Shown on Home while a work timer is running. Only mounted when the Work page isn't.
export default function FocusBadge({ onOpen }) {
  const [timer] = useStored('timer', { phase: 'idle' })
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  if (timer.phase === 'idle') return null

  const left = Math.max(0, timer.pausedLeft ?? timer.endsAt - now)
  const secs = Math.ceil(left / 1000)
  const clock = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`
  const label =
    timer.phase === 'choose-break' || left === 0 ? '🍅 round done! tap to pick a break'
      : timer.phase === 'break' ? `☕ break… ${clock}`
        : `🍅 focusing… ${clock}${timer.pausedLeft != null ? ' (paused)' : ''}`

  return (
    <button className="focus-badge px-border" onClick={onOpen}>
      {label}
    </button>
  )
}
