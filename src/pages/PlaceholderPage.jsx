import Card from '../components/Card'
import Icon from '../components/Icon'
import './PlaceholderPage.css'

// Henüz geliştirilmemiş menü bölümleri için dürüst önizleme ekranı.
function PlaceholderPage({ item, onNavigate }) {
  return (
    <Card className="placeholder" aria-labelledby="placeholder-title">
      <span className="placeholder-icon">
        <Icon name={item.icon} size={32} />
      </span>
      <h1 id="placeholder-title" className="placeholder-title">
        {item.label}
      </h1>
      <p className="placeholder-text">{item.description}</p>
      <p className="placeholder-text">
        Bu bölüm henüz geliştirilmedi. Şimdilik ana sayfadaki demo içeriğini kullanabilirsin.
      </p>
      <button type="button" className="placeholder-button" onClick={() => onNavigate('home')}>
        Ana Sayfaya Dön
      </button>
    </Card>
  )
}

export default PlaceholderPage
