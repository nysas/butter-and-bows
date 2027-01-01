// Hand-drawn SVG characters. Moods: 'happy' | 'calm' | 'sleepy' | 'excited'.

function Eyes({ mood, cx1, cx2, cy }) {
  if (mood === 'sleepy') {
    return (
      <g stroke="#5a3a26" strokeWidth="2.4" fill="none" strokeLinecap="round">
        <path d={`M${cx1 - 5} ${cy} q5 4 10 0`} />
        <path d={`M${cx2 - 5} ${cy} q5 4 10 0`} />
      </g>
    )
  }
  if (mood === 'excited') {
    return (
      <g stroke="#5a3a26" strokeWidth="2.6" fill="none" strokeLinecap="round">
        <path d={`M${cx1 - 5} ${cy + 2} q5 -7 10 0`} />
        <path d={`M${cx2 - 5} ${cy + 2} q5 -7 10 0`} />
      </g>
    )
  }
  return (
    <g className="blink">
      <ellipse cx={cx1} cy={cy} rx="4.6" ry="5.4" fill="#3b2418" />
      <ellipse cx={cx2} cy={cy} rx="4.6" ry="5.4" fill="#3b2418" />
      <circle cx={cx1 + 1.6} cy={cy - 2} r="1.6" fill="#fff" />
      <circle cx={cx2 + 1.6} cy={cy - 2} r="1.6" fill="#fff" />
    </g>
  )
}

export function Cat({ mood = 'happy' }) {
  return (
    <svg viewBox="0 0 140 130" className={`critter cat mood-${mood}`} aria-label="cream cat with a pink bow">
      <path className="tail" d="M104 104 C128 100 132 74 118 64" stroke="#f3dcc4" strokeWidth="11" fill="none" strokeLinecap="round" />
      <ellipse cx="72" cy="104" rx="36" ry="22" fill="#fff4e8" stroke="#e9cfb5" strokeWidth="2" />
      <g className="head">
        <path d="M34 44 L40 14 L60 34Z" fill="#fff4e8" stroke="#e9cfb5" strokeWidth="2" strokeLinejoin="round" />
        <path d="M110 44 L104 14 L84 34Z" fill="#fff4e8" stroke="#e9cfb5" strokeWidth="2" strokeLinejoin="round" />
        <path d="M41 38 L43 22 L54 33Z" fill="#f7b8c8" />
        <path d="M103 38 L101 22 L90 33Z" fill="#f7b8c8" />
        <ellipse cx="72" cy="58" rx="40" ry="33" fill="#fff4e8" stroke="#e9cfb5" strokeWidth="2" />
        <Eyes mood={mood} cx1={58} cx2={86} cy={56} />
        <ellipse cx="48" cy="68" rx="7" ry="4" fill="#f7b8c8" opacity=".8" />
        <ellipse cx="96" cy="68" rx="7" ry="4" fill="#f7b8c8" opacity=".8" />
        <path d="M68 64 h8 l-4 4z" fill="#ee8aa5" />
        <path d="M72 68 q-4 6 -9 3 M72 68 q4 6 9 3" stroke="#5a3a26" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <g stroke="#d9bfa6" strokeWidth="1.4" strokeLinecap="round">
          <path d="M40 62 h-14 M40 67 l-13 3" />
          <path d="M104 62 h14 M104 67 l13 3" />
        </g>
        {/* bow */}
        <g transform="translate(96 26) rotate(18)">
          <path d="M0 0 C-10 -10 -18 -4 -14 4 C-10 12 -4 6 0 0Z" fill="#f4a7bb" stroke="#d9708f" strokeWidth="1.5" />
          <path d="M0 0 C10 -10 18 -4 14 4 C10 12 4 6 0 0Z" fill="#f4a7bb" stroke="#d9708f" strokeWidth="1.5" />
          <circle r="3.6" fill="#ee8aa5" />
        </g>
      </g>
      <ellipse cx="56" cy="122" rx="9" ry="5" fill="#fff4e8" stroke="#e9cfb5" strokeWidth="2" />
      <ellipse cx="88" cy="122" rx="9" ry="5" fill="#fff4e8" stroke="#e9cfb5" strokeWidth="2" />
    </svg>
  )
}

export function Dog({ mood = 'happy' }) {
  return (
    <svg viewBox="0 0 140 130" className={`critter dog mood-${mood}`} aria-label="brown puppy with floppy ears">
      <path className="tail" d="M34 100 C14 96 10 80 18 70" stroke="#b07e5a" strokeWidth="10" fill="none" strokeLinecap="round" />
      <ellipse cx="70" cy="104" rx="36" ry="22" fill="#c99a76" stroke="#a87752" strokeWidth="2" />
      <ellipse cx="70" cy="110" rx="18" ry="12" fill="#f4e2cf" />
      <g className="head">
        <ellipse cx="70" cy="56" rx="38" ry="34" fill="#c99a76" stroke="#a87752" strokeWidth="2" />
        <path className="ear-l" d="M38 36 C20 38 18 70 30 78 C38 70 40 52 44 42Z" fill="#8b5e3c" />
        <path className="ear-r" d="M102 36 C120 38 122 70 110 78 C102 70 100 52 96 42Z" fill="#8b5e3c" />
        <ellipse cx="70" cy="72" rx="20" ry="15" fill="#f4e2cf" />
        <Eyes mood={mood} cx1={56} cx2={84} cy={52} />
        <ellipse cx="44" cy="66" rx="6" ry="3.6" fill="#f4a7bb" opacity=".75" />
        <ellipse cx="96" cy="66" rx="6" ry="3.6" fill="#f4a7bb" opacity=".75" />
        <ellipse cx="70" cy="65" rx="6" ry="4.4" fill="#3b2418" />
        <path d="M70 69 v4 q-5 5 -9 1 M70 73 q5 5 9 1" stroke="#3b2418" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        {mood !== 'sleepy' && <path d="M66 77 q4 9 8 0z" fill="#ee8aa5" />}
        <ellipse cx="84" cy="30" rx="8" ry="6" fill="#a87752" opacity=".55" />
      </g>
      <ellipse cx="54" cy="122" rx="9" ry="5" fill="#c99a76" stroke="#a87752" strokeWidth="2" />
      <ellipse cx="86" cy="122" rx="9" ry="5" fill="#c99a76" stroke="#a87752" strokeWidth="2" />
    </svg>
  )
}

export function Koi({ color = '#f59a6b', spots = '#fff' }) {
  return (
    <svg viewBox="0 0 80 36" className="koi-svg" aria-hidden="true">
      <g className="koi-tail">
        <path d="M14 18 C4 6 0 8 2 18 C0 28 4 30 14 18Z" fill={color} opacity=".9" />
      </g>
      <path d="M10 18 C20 4 58 2 74 18 C58 34 20 32 10 18Z" fill={spots} />
      <path d="M30 8 C40 4 52 6 56 12 C48 16 38 14 30 8Z" fill={color} />
      <path d="M40 26 C46 30 56 28 60 24 C52 22 46 22 40 26Z" fill={color} />
      <ellipse cx="66" cy="16" rx="4" ry="5" fill={color} opacity=".85" />
      <path d="M34 11 C30 2 24 0 22 4 C26 6 30 8 34 11Z M34 25 C30 34 24 36 22 32 C26 30 30 28 34 25Z" fill={color} opacity=".7" />
      <circle cx="68" cy="14" r="1.6" fill="#3b2418" />
    </svg>
  )
}

// Her look: brown hair, hazel eyes, pink blush, long lashes, short pink dress, white boots.
function HazelEyes({ mood }) {
  if (mood === 'excited') {
    return (
      <g stroke="#3b2418" strokeWidth="2.6" fill="none" strokeLinecap="round">
        <path d="M41 64 q6 -7 12 0" />
        <path d="M67 64 q6 -7 12 0" />
        <path d="M40 63 l-4 -3 M80 63 l4 -3" strokeWidth="1.8" />
      </g>
    )
  }
  return (
    <g className="blink">
      {[47, 73].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy="64" rx="6" ry="7" fill="#fff" />
          <ellipse cx={cx} cy="65" rx="5" ry="6" fill="#8a6a2f" />
          <ellipse cx={cx} cy="66.5" rx="3.6" ry="4" fill="#6f8a45" opacity=".75" />
          <circle cx={cx} cy="65.5" r="2.2" fill="#2a1a10" />
          <circle cx={cx + 2} cy="62.5" r="1.7" fill="#fff" />
          <circle cx={cx - 2} cy="68" r=".9" fill="#fff" />
          {/* lashes */}
          <path
            d={`M${cx - 7} 61 q7 -7 14 0 M${cx - 7} 61 l-3 -3 M${cx - 5} 58.6 l-2 -3.4 M${cx + 5} 58.6 l2 -3.4 M${cx + 7} 61 l3 -3`}
            stroke="#2a1a10" strokeWidth="1.8" fill="none" strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  )
}

export function Girl({ mood = 'calm' }) {
  return (
    <svg viewBox="0 0 120 176" className={`critter girl mood-${mood}`} aria-label="your avatar: girl with brown hair and a pink dress">
      {/* long hair behind */}
      <path d="M24 60 C14 104 26 122 38 124 L82 124 C94 122 106 104 96 60Z" fill="#7a4a2c" />
      {/* legs + white boots */}
      <rect x="47" y="138" width="8" height="18" rx="4" fill="#f6d2b8" />
      <rect x="65" y="138" width="8" height="18" rx="4" fill="#f6d2b8" />
      <path d="M44 150 h13 v14 q0 4 -4 4 h-12 q-5 0 -4 -4 q1 -4 7 -5z" fill="#fff" stroke="#e7d6d9" strokeWidth="1.5" />
      <path d="M63 150 h13 v9 q6 1 7 5 q1 4 -4 4 h-12 q-4 0 -4 -4z" fill="#fff" stroke="#e7d6d9" strokeWidth="1.5" />
      {/* arms */}
      <g className="arm-wave">
        <path d="M84 104 q14 6 16 -10" stroke="#f6d2b8" strokeWidth="8" fill="none" strokeLinecap="round" />
      </g>
      <path d="M36 104 q-10 12 -6 24" stroke="#f6d2b8" strokeWidth="8" fill="none" strokeLinecap="round" />
      {/* short pink dress */}
      <path d="M44 96 C50 92 70 92 76 96 L92 142 C74 148 46 148 28 142Z" fill="#f7a8bf" />
      <path d="M28 142 C46 148 74 148 92 142 L90 136 C72 142 48 142 30 136Z" fill="#fff" opacity=".7" />
      <path d="M50 96 q10 8 20 0" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <g transform="translate(60 106)">
        <path d="M0 0 C-6 -6 -11 -2 -8 2 C-6 7 -3 3 0 0Z M0 0 C6 -6 11 -2 8 2 C6 7 3 3 0 0Z" fill="#fff" />
        <circle r="2" fill="#ee8aa5" />
      </g>
      <rect x="54" y="84" width="12" height="12" rx="5" fill="#efc3a3" />
      <g className="head">
        <ellipse cx="60" cy="58" rx="32" ry="32" fill="#f8d8c0" />
        {/* bangs */}
        <path d="M26 60 C22 26 44 16 60 16 C80 16 100 28 94 60 C90 46 84 40 76 36 C74 44 66 44 60 38 C54 46 42 46 40 40 C34 46 30 52 26 60Z" fill="#7a4a2c" />
        <path d="M44 24 q10 -5 22 -2" stroke="#a06a45" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity=".7" />
        <HazelEyes mood={mood} />
        <ellipse cx="35" cy="74" rx="7" ry="4.2" fill="#f49ab4" opacity=".75" />
        <ellipse cx="85" cy="74" rx="7" ry="4.2" fill="#f49ab4" opacity=".75" />
        <g fill="#fff" opacity=".8"><circle cx="33" cy="73" r=".9" /><circle cx="37" cy="75" r=".7" /><circle cx="83" cy="73" r=".9" /><circle cx="87" cy="75" r=".7" /></g>
        {mood === 'excited'
          ? <path d="M54 77 q6 8 12 0z" fill="#c9566f" />
          : <path d="M55 78 q5 4 10 0" stroke="#b5566b" strokeWidth="2" fill="none" strokeLinecap="round" />}
        {/* pink bow clip */}
        <g transform="translate(84 28) rotate(20)">
          <path d="M0 0 C-9 -9 -16 -4 -12 3 C-9 10 -4 5 0 0Z" fill="#f4a7bb" stroke="#d9708f" strokeWidth="1.4" />
          <path d="M0 0 C9 -9 16 -4 12 3 C9 10 4 5 0 0Z" fill="#f4a7bb" stroke="#d9708f" strokeWidth="1.4" />
          <circle r="3" fill="#ee8aa5" />
        </g>
      </g>
    </svg>
  )
}
