// Özgün, sade ahşap kütüphane illüstrasyonu (yer tutucu). İleride onaylı bir görselle değiştirilebilir.
const fill = (token) => ({ fill: `var(--color-${token})` })

const BOOK_TONES = ['primary', 'cream', 'primary-strong', 'bg', 'wood', 'surface']
const SHELF_ROWS = [78, 128, 178]
const BOOK_WIDTHS = [12, 9, 14, 10, 12, 8, 13]
const BOOK_OFFSETS = BOOK_WIDTHS.map((_, index) =>
  BOOK_WIDTHS.slice(0, index).reduce((sum, width) => sum + width + 2, 8),
)

function Bookshelf({ x }) {
  return (
    <g>
      <rect x={x} y="28" width="110" height="196" rx="4" style={fill('wood-dark')} />
      {SHELF_ROWS.map((rowBottom, rowIndex) => (
        <g key={rowBottom}>
          {BOOK_WIDTHS.map((width, bookIndex) => {
            const height = 34 + ((bookIndex + rowIndex) % 3) * 5
            return (
              <rect
                key={bookIndex}
                x={x + BOOK_OFFSETS[bookIndex]}
                y={rowBottom - height}
                width={width}
                height={height}
                rx="1.5"
                style={fill(BOOK_TONES[(bookIndex + rowIndex * 2) % BOOK_TONES.length])}
              />
            )
          })}
          <rect x={x} y={rowBottom} width="110" height="6" style={fill('wood')} />
        </g>
      ))}
    </g>
  )
}

function LibraryRoom({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 400 260"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="400" height="260" style={fill('wood')} />

      <path d="M145 200V90a55 55 0 0 1 110 0v110Z" style={fill('bg')} />
      <path d="M145 170q55-35 110-5v35H145Z" style={fill('primary')} />
      <path
        d="M145 200V90a55 55 0 0 1 110 0v110ZM200 35v165M145 120h110"
        fill="none"
        strokeWidth="7"
        style={{ stroke: 'var(--color-wood-dark)' }}
      />

      <Bookshelf x={18} />
      <Bookshelf x={272} />

      <rect x="0" y="222" width="400" height="38" style={fill('text')} opacity="0.85" />
      <rect x="105" y="206" width="190" height="14" rx="3" style={fill('wood-dark')} />

      <circle cx="140" cy="182" r="26" style={fill('cream')} opacity="0.3" />
      <path d="M138 205v-24" strokeWidth="3" style={{ stroke: 'var(--color-text)' }} />
      <path d="M124 184l8-18h12l8 18Z" style={fill('cream')} />

      <path d="M175 205q25-12 25-2 0-10 25 2v-4q-25-10-25 0 0-10-25 0Z" style={fill('cream')} />

      <rect x="250" y="190" width="18" height="16" rx="3" style={fill('primary-strong')} />
      <ellipse cx="252" cy="183" rx="9" ry="5" style={fill('primary')} transform="rotate(-30 252 183)" />
      <ellipse cx="266" cy="182" rx="9" ry="5" style={fill('primary')} transform="rotate(30 266 182)" />
    </svg>
  )
}

export default LibraryRoom
