import { createContext, useContext } from 'react'
import { createPortal } from 'react-dom'

// Pixel-art building blocks: sprites drawn from text maps, and retro windows.

const PALETTE = {
  H: '#7a4a2c', // hair
  S: '#f8d8c0', // skin
  E: '#2a170f', // eye / lash
  Z: '#8a6a2f', // hazel
  B: '#f49ab4', // blush
  P: '#f7a8bf', // dress
  W: '#ffffff',
  K: '#ee8aa5', // bow / nose
  M: '#c9566f', // mouth
  C: '#fff4e8', // cat fur
  O: '#e6cdb4', // cat ear edge
  T: '#f3dcc4', // cat tail
  D: '#8b5e3c', // dog ears
  L: '#c99a76', // dog fur
  U: '#f4e2cf', // dog muzzle
}

const MAPS = {
  girl: [
    '....HHHHHHHK.K..',
    '...HHHHHHHHHKK..',
    '..HHHHHHHHHHHKK.',
    '..HHSHHHSSHHHHH.',
    '..HSSSSSSSSSSSH.',
    '.HHSEESSSSEESHH.',
    '.HHSEZSSSSEZSHH.',
    '.HHSBSSSSSSBSHH.',
    '.HHSSSSMMSSSSHH.',
    '.HHHSSSSSSSSHHH.',
    '.HHHHSSSSSSHHHH.',
    '.HHH.PPWWPP.HHH.',
    '.HH.SPPPPPPS.HH.',
    '....SPPKKPPS....',
    '...PPPPPPPPPP...',
    '..PPPPPPPPPPPP..',
    '..WWWWWWWWWWWW..',
    '.....SS..SS.....',
    '.....SS..SS.....',
    '....WWW..WWW....',
    '....WWW..WWW....',
  ],
  cat: [
    '.O.......O.....',
    '.OCK....KCO....',
    '.OCCCCCCCCO....',
    '.CCECCCCECC....',
    '.CBCCKKCCBC...T',
    '..CCCCCCCC...T.',
    '..CCCCCCCCCCTT.',
    '..CCCCCCCCCCC..',
    '..C.C....C.C...',
  ],
  dog: [
    '.DD......DD....',
    'DDLLLLLLLLDD...',
    'DDLELLLLELDD...',
    'DDLLLEELLLDD...',
    '.DLLUUUULLD...L',
    '..LLLUULLL...L.',
    '..LLLLLLLLLLLL.',
    '..LLLLLLLLLLL..',
    '..L.L....L.L...',
  ],
  koi: [
    '......RR.....',
    'R...WWRRWWW..',
    'RRWWRRWWWRWE.',
    'RRWWWWWRRWWW.',
    'R...WWRWWWW..',
    '......RR.....',
  ],
}

// Sleepy eyes: swap the open-eye rows for closed lines.
const SLEEPY = {
  girl: { 5: '.HHSSSSSSSSSSHH.', 6: '.HHSEESSSSEESHH.' },
  cat: { 3: '.CCCCCCCCCC....', 4: '.CBEECEECBC...T' },
  dog: { 2: 'DDLLLLLLLLDD...', 3: 'DDLEELLEELDD...' },
}

// Closet unlocks (outfit, pet accessories) restyle every sprite through this context.
export const LookContext = createContext({})

const VARIANTS = {
  leopard: (rows) => rows.map((r, y) => (y >= 13 && y <= 15 ? [...r].map((ch, x) => (ch === 'P' && (x + y) % 3 === 0 ? 'K' : ch)).join('') : r)),
  crown: (rows, name) => (name === 'girl'
    ? ['...Y.Y.Y.Y......', '...YYYYYYY......', ...rows.slice(2)]
    : ['...Y.Y.Y.......', '...YYYYY.......', ...rows]),
  bluebow: (rows) => rows.map((r, y) => (y === 1 ? '.OCX....XCO....' : r)),
  bandana: (rows) => rows.map((r, y) => (y === 5 ? '..LNNNNNNL...L.' : r)),
  shades: (rows) => rows.map((r, y) => (y === 2 ? 'DDLGGLLGGLDD...' : r)),
}

export function Sprite({ name, scale = 4, mood, koiColor = '#f59a6b', koiSpots, className = '', look }) {
  const ctx = useContext(LookContext)
  const style = look ?? ctx[{ girl: 'outfit', cat: 'cat', dog: 'dog' }[name]]
  const palette = { ...PALETTE, ...style?.palette, ...(name === 'koi' && koiSpots ? { W: koiSpots } : {}) }
  let rows = MAPS[name]
  if (mood === 'sleepy' && SLEEPY[name]) rows = rows.map((r, i) => SLEEPY[name][i] ?? r)
  if (style?.variant) rows = VARIANTS[style.variant](rows, name)
  const width = Math.max(...rows.map((r) => r.length))
  const rects = []
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const fill = ch === 'R' ? koiColor : palette[ch]
      if (fill) rects.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={fill} />)
    }),
  )
  return (
    <svg
      className={`sprite ${className}`}
      width={width * scale}
      height={rows.length * scale}
      viewBox={`0 0 ${width} ${rows.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rects}
    </svg>
  )
}

export function Win({ title, tone = 'pink', className = '', extra, children }) {
  return (
    <section className={`win tone-${tone} ${className}`}>
      <div className="win-bar" aria-hidden="true"><i /><i /><i /></div>
      <div className="win-body">
        <div className="win-content">
          <header className="win-head">
            <h2 className="win-title">{title}</h2>
            {extra}
          </header>
          {children}
        </div>
        <div className="win-scroll" aria-hidden="true"><span /></div>
      </div>
    </section>
  )
}

// Popups and toasts render at the page root so no window can paint over them.
export function Portal({ children }) {
  return createPortal(children, document.body)
}
