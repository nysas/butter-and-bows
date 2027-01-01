// Closet items unlock at a streak level and lock again if the streak drops below it.

export const OUTFITS = [
  { id: 'pink', name: 'Pink dress', level: 0, palette: { P: '#f7a8bf', W: '#ffffff', K: '#ee8aa5' } },
  { id: 'butter', name: 'Butter sundress', level: 3, palette: { P: '#fbeaa8', W: '#ffffff', K: '#e3bf4c' } },
  { id: 'overalls', name: 'Blue overalls', level: 7, palette: { P: '#7fb2e0', W: '#f7a8bf', K: '#ffffff' } },
  { id: 'hoodie', name: 'Cocoa hoodie', level: 14, palette: { P: '#8b5e3c', W: '#e6cdb4', K: '#f7a8bf' } },
  { id: 'leopard', name: 'Leopard glam', level: 21, palette: { P: '#e9c9a6', W: '#3b2418', K: '#5a3a26' }, variant: 'leopard' },
  { id: 'gown', name: 'Princess gown', level: 30, palette: { P: '#f9c9d6', W: '#fbeaa8', K: '#e3bf4c', Y: '#e3bf4c' }, variant: 'crown' },
]

export const CAT_ACCESSORIES = [
  { id: 'none', name: 'Pink bow', level: 0 },
  { id: 'crown', name: 'Crown', level: 5, palette: { Y: '#e3bf4c' }, variant: 'crown' },
  { id: 'bluebow', name: 'Blue bow', level: 10, palette: { X: '#7fb2e0' }, variant: 'bluebow' },
]

export const DOG_ACCESSORIES = [
  { id: 'none', name: 'Nothing', level: 0 },
  { id: 'bandana', name: 'Bandana', level: 5, palette: { N: '#ee8aa5' }, variant: 'bandana' },
  { id: 'shades', name: 'Shades', level: 12, palette: { G: '#2a170f' }, variant: 'shades' },
]

// Extra koi that join the three starter koi in the pond.
export const KOI = [
  { id: 'golden', name: 'Golden koi', level: 4, color: '#e3bf4c', spots: '#fff8e0' },
  { id: 'lilac', name: 'Lilac koi', level: 9, color: '#b99ad8', spots: '#ffffff' },
  { id: 'midnight', name: 'Midnight koi', level: 18, color: '#3b2418', spots: '#e6cdb4' },
]

export const SKIES = [
  { id: 'classic', name: 'Classic cream', level: 0 },
  { id: 'sunset', name: 'Sunset', level: 2 },
  { id: 'starry', name: 'Starry night', level: 6 },
  { id: 'blossom', name: 'Cherry blossom', level: 15 },
  { id: 'rain', name: 'Cozy rain', level: 25 },
]

export const DEFAULT_CLOSET = { outfit: 'pink', cat: 'none', dog: 'none', koi: ['golden', 'lilac', 'midnight'], sky: 'classic' }

function pick(list, id, level) {
  const item = list.find((x) => x.id === id)
  return item && item.level <= level ? item : list[0]
}

// What actually shows right now, given the saved choices and today's level.
export function effectiveLook(closet, level) {
  const c = { ...DEFAULT_CLOSET, ...closet }
  return {
    outfit: pick(OUTFITS, c.outfit, level),
    cat: pick(CAT_ACCESSORIES, c.cat, level),
    dog: pick(DOG_ACCESSORIES, c.dog, level),
    koi: KOI.filter((k) => k.level <= level && c.koi.includes(k.id)),
    sky: pick(SKIES, c.sky, level),
  }
}

export function unlockedAt(level) {
  return [...OUTFITS, ...CAT_ACCESSORIES, ...DOG_ACCESSORIES, ...KOI, ...SKIES].filter((x) => x.level === level)
}
