import { useState } from 'react'
import CountryFlag from '../../components/CountryFlag'
import Icon from '../../components/Icon'
import { getEducationLevelLabel, getRole, getStageKeyLabel } from '../../lib/profileOptions'

const VISIBLE_COUNT = 3

// Sunucunun hesapladığı katılımcı dağılımları (kişi sayısına göre büyükten küçüğe gelir).
// Yalnızca herkese açık paylaşılan bilgiler; küçük lobilerde kurum ve sınıf dağılımı sunucuda saklanır.
// Bir kişinin birden fazla rolü olabilir; rol sayıları toplam katılımcı sayısını aşabilir.
const SECTIONS = [
  { dim: 'country', title: 'Ülkeler', render: (item) => <CountryFlag code={item.key} /> },
  {
    dim: 'role',
    title: 'Roller (kişi başına en fazla 3)',
    render: (item) => {
      const role = getRole(item.key)
      return (
        <>
          <Icon name={role.icon} size={14} />
          {role.label}
        </>
      )
    },
  },
  { dim: 'education_level', title: 'Eğitim seviyesi', render: (item) => getEducationLevelLabel(item.key) },
  { dim: 'education_stage', title: 'Sınıf / dönem', render: (item) => getStageKeyLabel(item.key) },
  { dim: 'university', title: 'Üniversiteler', render: (item) => item.label },
  { dim: 'company', title: 'Şirketler', render: (item) => item.label },
]

function DistributionSection({ section, items, roomId }) {
  const [expanded, setExpanded] = useState(false)
  const shown = expanded ? items : items.slice(0, VISIBLE_COUNT)
  const hiddenCount = items.length - VISIBLE_COUNT
  const listId = `room-dist-${roomId}-${section.dim}`

  return (
    <div className="room-dist-section">
      <h4 className="room-dist-title">{section.title}</h4>
      <ul id={listId} className="room-dist-list">
        {shown.map((item) => (
          <li key={item.key} className="room-dist-chip">
            <span className="room-dist-label">{section.render(item)}</span>
            <span className="room-dist-count">
              {item.count}
              <span className="visually-hidden"> kişi</span>
            </span>
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <button
          type="button"
          className="room-link-button room-dist-more"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'Daha az göster' : `Daha fazlasını göster (+${hiddenCount})`}
        </button>
      )}
    </div>
  )
}

function RoomDistributions({ roomId, distributions }) {
  const sections = SECTIONS.filter((section) => distributions?.[section.dim]?.length > 0)
  if (sections.length === 0) return null

  return (
    <div className="room-dist" aria-label="Katılımcı dağılımı">
      {sections.map((section) => (
        <DistributionSection key={section.dim} section={section} items={distributions[section.dim]} roomId={roomId} />
      ))}
    </div>
  )
}

export default RoomDistributions
