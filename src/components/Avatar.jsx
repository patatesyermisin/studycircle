import { getInitials } from '../lib/format'
import './Avatar.css'

// Profil fotoğrafı yerine baş harfli yer tutucu. İsim her zaman yanında yazılı olduğu için dekoratiftir.
function Avatar({ name, tone = 'sage', size = 44 }) {
  return (
    <span
      className={`avatar avatar--${tone}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  )
}

export default Avatar
