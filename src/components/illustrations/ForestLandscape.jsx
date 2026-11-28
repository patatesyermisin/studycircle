// Özgün, sade orman/vadi illüstrasyonu (yer tutucu). İleride onaylı bir görselle değiştirilebilir.
const fill = (token) => ({ fill: `var(--color-${token})` })

const TREES = [
  { id: 't1', x: 40, y: 345, scale: 1.3 },
  { id: 't2', x: 95, y: 360, scale: 1 },
  { id: 't3', x: 150, y: 372, scale: 0.8 },
  { id: 't4', x: 640, y: 365, scale: 0.9 },
  { id: 't5', x: 700, y: 345, scale: 1.35 },
  { id: 't6', x: 760, y: 360, scale: 1.05 },
]

function ForestLandscape({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 800 400"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="forest-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--color-cream)' }} />
          <stop offset="1" style={{ stopColor: 'var(--color-surface)' }} />
        </linearGradient>
      </defs>

      <rect width="800" height="400" fill="url(#forest-sky)" />
      <circle cx="560" cy="165" r="46" style={fill('wood')} opacity="0.3" />

      <path
        d="M0 235 120 150l100 50 120-90 120 80 100-50 120 60 120-50v250H0Z"
        style={fill('bg')}
      />
      <path
        d="M0 275q150-70 300-20t300-15 200-10v170H0Z"
        style={fill('primary')}
      />
      <path
        d="M170 305q230-25 470 0v28q-240 18-470 0Z"
        style={fill('surface')}
        opacity="0.9"
      />
      <path
        d="M0 320q200-25 400 5t400-20v95H0Z"
        style={fill('primary-strong')}
      />

      {TREES.map((tree) => {
        const { x, y, scale } = tree
        return (
          <g key={tree.id} style={fill('text')}>
            <path d={`M${x} ${y - 90 * scale}l${-26 * scale} ${55 * scale}h${52 * scale}Z`} />
            <path d={`M${x} ${y - 65 * scale}l${-32 * scale} ${65 * scale}h${64 * scale}Z`} />
          </g>
        )
      })}

      <path d="M0 368q400-25 800 2v30H0Z" style={fill('text')} />
    </svg>
  )
}

export default ForestLandscape
