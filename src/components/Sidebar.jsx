import Icon from './Icon'
import LogoMark from './illustrations/LogoMark'
import './Sidebar.css'

// badges: menü öğesi kimliğine göre küçük sayı rozeti (ör. { messages: 3 }).
function Sidebar({ items, activeView, onNavigate, badges = {} }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <LogoMark className="sidebar-logo" />
        <span className="sidebar-name">StudyCircle</span>
      </div>

      <nav className="sidebar-nav" aria-label="Ana menü">
        <ul className="sidebar-list">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="sidebar-link"
                aria-current={item.id === activeView ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
              >
                <Icon name={item.icon} size={22} />
                <span>{item.label}</span>
                {badges[item.id] > 0 && (
                  <span className="sidebar-badge">
                    {badges[item.id] > 99 ? '99+' : badges[item.id]}
                    <span className="visually-hidden"> okunmamış</span>
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}

export default Sidebar
