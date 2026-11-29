import Icon from '../../components/Icon'
import InfoTooltip from '../../components/InfoTooltip'
import './stats.css'

// Küçük istatistik kartı: ikon, değer, etiket. Açıklama gerekiyorsa etiketin yanında bilgi ikonu.
function StatTile({ icon, label, value, info, tone = 'default' }) {
  return (
    <div className={`stat-tile stat-tile--${tone}`}>
      <span className="stat-tile-icon" aria-hidden="true">
        <Icon name={icon} size={18} />
      </span>
      <span className="stat-tile-value">{value}</span>
      <span className="stat-tile-label">
        {label}
        {info && <InfoTooltip label={label}>{info}</InfoTooltip>}
      </span>
    </div>
  )
}

export default StatTile
