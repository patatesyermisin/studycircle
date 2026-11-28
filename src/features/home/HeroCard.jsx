import Card from '../../components/Card'
import ForestLandscape from '../../components/illustrations/ForestLandscape'
import './HeroCard.css'

function HeroCard({ className = '' }) {
  return (
    <Card className={`hero-card ${className}`} aria-label="Günün mesajı">
      <ForestLandscape className="hero-card-art" />
      <div className="hero-card-overlay">
        <p className="hero-card-quote">Küçük, düzenli adımlar büyük gelişimler getirir.</p>
      </div>
    </Card>
  )
}

export default HeroCard
