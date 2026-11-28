// Hazır avatarlar: Sage & Wood paletiyle çizilmiş özgün, basit doğa temalı SVG'ler.
// Renkler token'lardan alınır. Avatar yanında her zaman ad yazıldığı için dekoratiftir.

const fill = (token) => ({ fill: `var(--color-${token})` })
const stroke = (token) => ({ fill: 'none', stroke: `var(--color-${token})`, strokeLinecap: 'round' })

const PRESETS = {
  fox: {
    bg: 'surface',
    draw: () => (
      <>
        <polygon points="13,12 25,25 11,31" style={fill('wood-dark')} />
        <polygon points="51,12 39,25 53,31" style={fill('wood-dark')} />
        <path d="M11 28 Q32 13 53 28 L45 45 Q32 55 19 45 Z" style={fill('wood')} />
        <path d="M21 40 Q32 33 43 40 Q32 55 21 40 Z" style={fill('cream')} />
        <circle cx="24" cy="33" r="2.6" style={fill('text')} />
        <circle cx="40" cy="33" r="2.6" style={fill('text')} />
        <circle cx="32" cy="44" r="2.6" style={fill('text')} />
      </>
    ),
  },
  owl: {
    bg: 'bg',
    draw: () => (
      <>
        <polygon points="15,14 23,22 14,25" style={fill('primary-strong')} />
        <polygon points="49,14 41,22 50,25" style={fill('primary-strong')} />
        <ellipse cx="32" cy="36" rx="19" ry="20" style={fill('primary-strong')} />
        <ellipse cx="32" cy="46" rx="11" ry="9" style={fill('primary')} />
        <circle cx="24.5" cy="31" r="7.5" style={fill('cream')} />
        <circle cx="39.5" cy="31" r="7.5" style={fill('cream')} />
        <circle cx="24.5" cy="31" r="3.2" style={fill('text')} />
        <circle cx="39.5" cy="31" r="3.2" style={fill('text')} />
        <polygon points="29.5,37 34.5,37 32,42.5" style={fill('wood')} />
      </>
    ),
  },
  bear: {
    bg: 'surface',
    draw: () => (
      <>
        <circle cx="17" cy="18" r="7.5" style={fill('wood-dark')} />
        <circle cx="47" cy="18" r="7.5" style={fill('wood-dark')} />
        <circle cx="17" cy="18" r="3.5" style={fill('wood')} />
        <circle cx="47" cy="18" r="3.5" style={fill('wood')} />
        <circle cx="32" cy="35" r="19" style={fill('wood-dark')} />
        <ellipse cx="32" cy="42" rx="9.5" ry="7.5" style={fill('wood')} />
        <circle cx="24.5" cy="31" r="2.6" style={fill('text')} />
        <circle cx="39.5" cy="31" r="2.6" style={fill('text')} />
        <ellipse cx="32" cy="39" rx="3.6" ry="2.6" style={fill('text')} />
      </>
    ),
  },
  deer: {
    bg: 'cream',
    draw: () => (
      <>
        <path d="M24 21 L18 8 M20.5 13.5 L13 11 M47 8 L40 21 M43.5 13.5 L51 11" style={stroke('wood-dark')} strokeWidth="3" />
        <ellipse cx="17" cy="27" rx="7" ry="4" transform="rotate(-25 17 27)" style={fill('wood')} />
        <ellipse cx="47" cy="27" rx="7" ry="4" transform="rotate(25 47 27)" style={fill('wood')} />
        <ellipse cx="32" cy="36" rx="14" ry="17" style={fill('wood')} />
        <ellipse cx="32" cy="46" rx="7.5" ry="6" style={fill('cream')} />
        <circle cx="27" cy="24" r="1.6" style={fill('cream')} />
        <circle cx="37" cy="24" r="1.6" style={fill('cream')} />
        <circle cx="26" cy="34" r="2.5" style={fill('text')} />
        <circle cx="38" cy="34" r="2.5" style={fill('text')} />
        <ellipse cx="32" cy="44" rx="3" ry="2.2" style={fill('text')} />
      </>
    ),
  },
  rabbit: {
    bg: 'surface',
    draw: () => (
      <>
        <ellipse cx="24" cy="17" rx="5.5" ry="14" style={fill('cream')} />
        <ellipse cx="40" cy="17" rx="5.5" ry="14" style={fill('cream')} />
        <ellipse cx="24" cy="18" rx="2.5" ry="10" style={fill('wood')} />
        <ellipse cx="40" cy="18" rx="2.5" ry="10" style={fill('wood')} />
        <circle cx="32" cy="39" r="16" style={fill('cream')} />
        <circle cx="26" cy="37" r="2.4" style={fill('text')} />
        <circle cx="38" cy="37" r="2.4" style={fill('text')} />
        <ellipse cx="32" cy="43" rx="2.6" ry="2" style={fill('wood-dark')} />
        <path d="M32 45 L32 48 M29 49 Q32 51 35 49" style={stroke('wood-dark')} strokeWidth="1.6" />
      </>
    ),
  },
  squirrel: {
    bg: 'bg',
    draw: () => (
      <>
        <path d="M43 56 Q63 42 52 22 Q45 12 39 22 Q50 30 43 56 Z" style={fill('wood-dark')} />
        <polygon points="16,24 20,13 25,23" style={fill('wood')} />
        <polygon points="31,23 36,13 40,24" style={fill('wood')} />
        <circle cx="28" cy="36" r="15" style={fill('wood')} />
        <ellipse cx="28" cy="43" rx="7.5" ry="5.5" style={fill('cream')} />
        <circle cx="22.5" cy="33" r="2.4" style={fill('text')} />
        <circle cx="33.5" cy="33" r="2.4" style={fill('text')} />
        <circle cx="28" cy="40.5" r="2" style={fill('text')} />
      </>
    ),
  },
  panda: {
    bg: 'surface',
    draw: () => (
      <>
        <circle cx="17" cy="18" r="7.5" style={fill('text')} />
        <circle cx="47" cy="18" r="7.5" style={fill('text')} />
        <circle cx="32" cy="35" r="19" style={fill('cream')} />
        <ellipse cx="24" cy="33" rx="5" ry="6.5" transform="rotate(-20 24 33)" style={fill('text')} />
        <ellipse cx="40" cy="33" rx="5" ry="6.5" transform="rotate(20 40 33)" style={fill('text')} />
        <circle cx="24.5" cy="32.5" r="1.8" style={fill('cream')} />
        <circle cx="39.5" cy="32.5" r="1.8" style={fill('cream')} />
        <ellipse cx="32" cy="41" rx="3.4" ry="2.4" style={fill('text')} />
        <path d="M29 45 Q32 47.5 35 45" style={stroke('text')} strokeWidth="1.6" />
      </>
    ),
  },
  cat: {
    bg: 'bg',
    draw: () => (
      <>
        <polygon points="14,12 27,22 15,31" style={fill('primary-strong')} />
        <polygon points="50,12 37,22 49,31" style={fill('primary-strong')} />
        <circle cx="32" cy="36" r="18" style={fill('primary-strong')} />
        <ellipse cx="25" cy="34" rx="3.6" ry="4.4" style={fill('cream')} />
        <ellipse cx="39" cy="34" rx="3.6" ry="4.4" style={fill('cream')} />
        <ellipse cx="25" cy="34.5" rx="1.4" ry="3" style={fill('text')} />
        <ellipse cx="39" cy="34.5" rx="1.4" ry="3" style={fill('text')} />
        <polygon points="29.5,41 34.5,41 32,44" style={fill('wood')} />
        <path d="M14 41 L24 42 M14 46 L24 44.5 M50 41 L40 42 M50 46 L40 44.5" style={stroke('cream')} strokeWidth="1.4" />
      </>
    ),
  },
  hedgehog: {
    bg: 'cream',
    draw: () => (
      <>
        <polygon
          points="8,44 9,30 4,24 14,22 13,12 22,16 26,6 32,14 38,6 42,16 51,12 50,22 60,24 55,30 56,44"
          style={fill('wood-dark')}
        />
        <ellipse cx="32" cy="41" rx="15" ry="13" style={fill('wood')} />
        <ellipse cx="32" cy="45" rx="8" ry="6.5" style={fill('cream')} />
        <circle cx="26" cy="38" r="2.4" style={fill('text')} />
        <circle cx="38" cy="38" r="2.4" style={fill('text')} />
        <circle cx="32" cy="44" r="2.4" style={fill('text')} />
      </>
    ),
  },
  frog: {
    bg: 'surface',
    draw: () => (
      <>
        <circle cx="20" cy="24" r="8.5" style={fill('primary')} />
        <circle cx="44" cy="24" r="8.5" style={fill('primary')} />
        <ellipse cx="32" cy="39" rx="22" ry="15" style={fill('primary')} />
        <circle cx="20" cy="23" r="5" style={fill('cream')} />
        <circle cx="44" cy="23" r="5" style={fill('cream')} />
        <circle cx="20" cy="23.5" r="2.5" style={fill('text')} />
        <circle cx="44" cy="23.5" r="2.5" style={fill('text')} />
        <path d="M22 42 Q32 50 42 42" style={stroke('text')} strokeWidth="2.2" />
        <circle cx="16" cy="41" r="2.6" style={fill('wood')} />
        <circle cx="48" cy="41" r="2.6" style={fill('wood')} />
      </>
    ),
  },
}

function PresetAvatar({ avatarKey, size = 44 }) {
  const preset = PRESETS[avatarKey]
  if (!preset) return null

  return (
    <svg
      className="preset-avatar"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="32" cy="32" r="32" style={fill(preset.bg)} />
      {preset.draw()}
    </svg>
  )
}

export default PresetAvatar
