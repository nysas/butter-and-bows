import { PROFILE } from '../store'

const NEXT_GOODIE = 100

export default function Hud({ level, xp, health }) {
  const toNext = xp % NEXT_GOODIE
  return (
    <header className="hud">
      <div className="hud-left">
        <span className="hud-level">LV {String(level).padStart(2, '0')}</span>
        <span className="hud-xp">
          XP {xp}
          <span className="px-bar tone-blue" title={`${NEXT_GOODIE - toNext} XP to the next goodie`}>
            <span style={{ width: `${toNext}%` }} />
          </span>
        </span>
      </div>
      <div className="hud-right">
        <span className="heart" aria-hidden="true">♥</span>
        <span className="px-bar tone-green" title={`Self-care today: ${health}%`}>
          <span style={{ width: `${health}%` }} />
        </span>
        <span className="hud-player">PLAYER: {PROFILE.name.toUpperCase()}</span>
      </div>
    </header>
  )
}
