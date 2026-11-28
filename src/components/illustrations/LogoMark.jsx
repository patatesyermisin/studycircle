// Yer tutucu kitap + yaprak simgesi. Nihai logo değildir.
function LogoMark({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M32 20c-2-10 4-16 12-17 0 8-4 15-12 17Z"
        style={{ fill: 'var(--color-bg)' }}
      />
      <path
        d="M32 20c-4-8-10-11-16-10 2 7 8 11 16 10Z"
        style={{ fill: 'var(--color-surface)' }}
      />
      <path
        d="M6 20c10-4 20-2 26 4 6-6 16-8 26-4v20c-10-4-20-2-26 4-6-6-16-8-26-4Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M32 24v20" stroke="currentColor" strokeWidth="2.5" />
    </svg>
  )
}

export default LogoMark
