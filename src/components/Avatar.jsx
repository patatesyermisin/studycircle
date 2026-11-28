import './Avatar.css'

// Profil fotoğrafı yerine baş harfli yer tutucu. İsim her zaman yanında yazılı olduğu için dekoratiftir.
function Avatar({ name, tone = 'sage', size = 44 }) {
  return (
    <span
      className={`avatar avatar--${tone}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {name.charAt(0).toLocaleUpperCase('tr')}
    </span>
  )
}

export default Avatar
