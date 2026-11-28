import Icon from '../../components/Icon'
import './QuickActions.css'

function QuickActions({ onJoinRoom, onSetGoal, onShowPlan, className = '' }) {
  const actions = [
    { id: 'join-room', label: 'Çalışma Odasına Katıl', icon: 'group', onClick: onJoinRoom, primary: true },
    { id: 'set-goal', label: 'Hedef Belirle', icon: 'target', onClick: onSetGoal },
    { id: 'show-plan', label: 'Planını Gör', icon: 'calendar', onClick: onShowPlan },
  ]

  return (
    <section className={`quick-actions ${className}`} aria-label="Hızlı işlemler">
      <ul className="quick-actions-list">
        {actions.map((action) => (
          <li key={action.id}>
            <button
              type="button"
              className={`quick-action${action.primary ? ' quick-action--primary' : ''}`}
              onClick={action.onClick}
            >
              <Icon name={action.icon} size={26} className="quick-action-icon" />
              <span className="quick-action-label">{action.label}</span>
              <Icon name="chevronRight" size={20} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default QuickActions
