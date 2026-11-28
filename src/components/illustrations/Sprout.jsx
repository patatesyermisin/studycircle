// Özgün, sade filiz illüstrasyonu (yer tutucu).
const fill = (token) => ({ fill: `var(--color-${token})` })

function Sprout({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 160 140"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="80" cy="126" rx="62" ry="16" style={fill('wood-dark')} />
      <path
        d="M80 122c0-25-2-40 2-60"
        strokeWidth="5"
        strokeLinecap="round"
        style={{ stroke: 'var(--color-primary-strong)' }}
      />
      <path d="M82 72C60 52 40 56 34 68c16 12 36 12 48 4Z" style={fill('primary')} />
      <path d="M82 64c14-22 38-26 48-16-10 16-30 22-48 16Z" style={fill('primary')} />
      <path
        d="M120 20l-4 12M138 32l-10 8M100 14l2 12"
        strokeWidth="3"
        strokeLinecap="round"
        style={{ stroke: 'var(--color-wood)' }}
      />
    </svg>
  )
}

export default Sprout
