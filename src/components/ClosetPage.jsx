import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sprite, Win } from './Pixel'
import { CAT_ACCESSORIES, DEFAULT_CLOSET, DOG_ACCESSORIES, KOI, OUTFITS, SKIES } from '../unlocks'

const TABS = [
  ['outfits', '👗 OUTFITS'],
  ['pets', '🐾 PETS'],
  ['koi', '🐟 KOI'],
  ['skies', '☁️ SKIES'],
]

function LockBadge({ item, level }) {
  if (item.level <= level) return null
  const left = item.level - level
  return (
    <span className="closet-lock">
      🔒 LV {item.level}
      <small>{left} {left === 1 ? 'day' : 'days'} of streak to go</small>
    </span>
  )
}

function ItemCard({ item, level, selected, onPick, children }) {
  const locked = item.level > level
  return (
    <motion.button
      className={`closet-item px-border ${selected ? 'on' : ''} ${locked ? 'locked' : ''}`}
      onClick={() => !locked && onPick()}
      whileHover={locked ? {} : { y: -4 }}
      whileTap={locked ? { x: [0, -4, 4, 0] } : { scale: 0.92 }}
      aria-disabled={locked}
    >
      <span className="closet-preview">{children}</span>
      <b>{item.name}</b>
      {selected && !locked && <span className="closet-wearing">✓ {item.color ? 'swimming' : 'on'}</span>}
      <LockBadge item={item} level={level} />
    </motion.button>
  )
}

function SkyThumb({ id }) {
  return (
    <span className={`sky-thumb start sky-${id}`}>
      <span className="sky-deco-layer" />
    </span>
  )
}

export default function ClosetPage({ onHome, level, closet, setCloset, look }) {
  const [tab, setTab] = useState('outfits')
  const c = { ...DEFAULT_CLOSET, ...closet }
  const set = (patch) => setCloset((prev) => ({ ...DEFAULT_CLOSET, ...prev, ...patch }))
  const toggleKoi = (id) => set({ koi: c.koi.includes(id) ? c.koi.filter((k) => k !== id) : [...c.koi, id] })

  return (
    <div className="closet-page">
      <header className="page-top">
        <button className="px-btn ghost" onClick={onHome}>← HOME</button>
        <h1 className="page-title">CLOSET</h1>
      </header>

      <div className="closet-grid">
        <Win title="MIRROR" tone="butter" className="closet-mirror" extra={<span className="px-pill">LV {String(level).padStart(2, '0')}</span>}>
          <div className={`closet-stage start sky-${look.sky.id}`}>
            <span className="sky-deco-layer" />
            <div className="closet-stage-row">
              <Sprite name="cat" scale={4} className="hop" />
              <Sprite name="girl" scale={6} className="hop" />
              <Sprite name="dog" scale={4} className="hop" />
            </div>
            <div className="closet-floor" />
          </div>
          <p className="closet-note">Items unlock with your <b>current streak</b>. If your streak breaks, locked items switch back to the default until you level up again.</p>
        </Win>

        <Win title="WARDROBE" tone="pink" className="closet-wardrobe">
          <div className="time-tabs" role="tablist">
            {TABS.map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} className={`px-chip ${tab === id ? 'on' : ''}`} onClick={() => setTab(id)}>{label}</button>
            ))}
          </div>

          {tab === 'outfits' && (
            <div className="closet-items">
              {OUTFITS.map((o) => (
                <ItemCard key={o.id} item={o} level={level} selected={look.outfit.id === o.id} onPick={() => set({ outfit: o.id })}>
                  <Sprite name="girl" scale={4} look={o} />
                </ItemCard>
              ))}
            </div>
          )}

          {tab === 'pets' && (
            <>
              <p className="closet-sub">MOCHI</p>
              <div className="closet-items">
                {CAT_ACCESSORIES.map((a) => (
                  <ItemCard key={a.id} item={a} level={level} selected={look.cat.id === a.id} onPick={() => set({ cat: a.id })}>
                    <Sprite name="cat" scale={5} look={a} />
                  </ItemCard>
                ))}
              </div>
              <p className="closet-sub">BRUNO</p>
              <div className="closet-items">
                {DOG_ACCESSORIES.map((a) => (
                  <ItemCard key={a.id} item={a} level={level} selected={look.dog.id === a.id} onPick={() => set({ dog: a.id })}>
                    <Sprite name="dog" scale={5} look={a} />
                  </ItemCard>
                ))}
              </div>
            </>
          )}

          {tab === 'koi' && (
            <>
              <p className="closet-sub">Your three starter koi always swim. Unlocked koi join them. Tap to choose who swims.</p>
              <div className="closet-items">
                {KOI.map((k) => (
                  <ItemCard key={k.id} item={k} level={level} selected={c.koi.includes(k.id)} onPick={() => toggleKoi(k.id)}>
                    <Sprite name="koi" scale={6} koiColor={k.color} koiSpots={k.spots} />
                  </ItemCard>
                ))}
              </div>
            </>
          )}

          {tab === 'skies' && (
            <div className="closet-items">
              {SKIES.map((s) => (
                <ItemCard key={s.id} item={s} level={level} selected={look.sky.id === s.id} onPick={() => set({ sky: s.id })}>
                  <SkyThumb id={s.id} />
                </ItemCard>
              ))}
            </div>
          )}
        </Win>
      </div>
    </div>
  )
}
