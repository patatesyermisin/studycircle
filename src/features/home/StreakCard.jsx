import Card from '../../components/Card'
import DemoBadge from '../../components/DemoBadge'
import Icon from '../../components/Icon'
import Sprout from '../../components/illustrations/Sprout'
import './StreakCard.css'

function StreakCard({ days, className = '' }) {
  return (
    <Card className={`card--green streak-card ${className}`} aria-labelledby="streak-title">
      <div className="card-header">
        <h2 id="streak-title" className="card-title">
          <Icon name="flame" size={22} />
          Çalışma Serin
        </h2>
        <DemoBadge />
      </div>
      <div className="streak-card-content">
        <p className="streak-card-days">{days} gün</p>
        <p className="streak-card-message">Harika gidiyorsun!</p>
      </div>
      <Sprout className="streak-card-art" />
    </Card>
  )
}

export default StreakCard
