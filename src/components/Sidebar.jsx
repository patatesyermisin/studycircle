import Icon from './Icon'
import LogoMark from './illustrations/LogoMark'
import './Sidebar.css'

function Sidebar({ items, activeView, onNavigate }) {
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
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}

export default Sidebar
