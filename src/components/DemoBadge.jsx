import './DemoBadge.css'

function DemoBadge({ light = false }) {
  return (
    <span
      className={`demo-badge${light ? ' demo-badge--light' : ''}`}
      title="Bu bilgiler örnek veridir"
    >
      Demo
    </span>
  )
}

export default DemoBadge
