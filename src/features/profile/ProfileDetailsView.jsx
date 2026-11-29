import Icon from '../../components/Icon'
import InfoTooltip from '../../components/InfoTooltip'
import {
  getEducationLevelLabel,
  getLanguageName,
  getRole,
  getStageLabel,
} from '../../lib/profileOptions'
import { departmentLabel } from '../../lib/selectOptions'

// Profil penceresindeki roller, eğitim, iş ve diller. Sunucu yalnızca izleyicinin görmesine izin
// verilen alanları gönderir; burada yalnızca dolu alanlar çizilir (boş bölüm gösterilmez).
function ProfileDetailsView({ details }) {
  if (!details) return null

  const roles = details.roles ?? []
  const languages = details.languages ?? []
  const education = [
    details.education_level && getEducationLevelLabel(details.education_level),
    details.education_stage && getStageLabel(details.education_stage),
  ].filter(Boolean)

  const rows = [
    education.length > 0 && { key: 'education', icon: 'cap', label: 'Eğitim', value: education.join(' · ') },
    details.university && { key: 'university', icon: 'building', label: 'Üniversite / okul', value: details.university },
    (details.department_id || details.department) && {
      key: 'department',
      icon: 'book',
      label: 'Bölüm',
      value: details.department_id ? departmentLabel(details.department_id) : details.department,
    },
    details.company && { key: 'company', icon: 'briefcase', label: 'Şirket', value: details.company },
    details.expertise && { key: 'expertise', icon: 'flask', label: 'Uzmanlık', value: details.expertise },
    languages.length > 0 && {
      key: 'languages',
      icon: 'globe',
      label: 'Diller',
      value: languages.map(getLanguageName).join(', '),
    },
  ].filter(Boolean)

  if (roles.length === 0 && rows.length === 0) return null

  return (
    <section className="profile-dialog-section profile-details-view" aria-label="Eğitim, iş ve diller">
      {roles.length > 0 && (
        <div className="profile-role-row">
        <ul className="profile-role-list" aria-label="Roller">
          {roles.map((code) => {
            const role = getRole(code)
            return (
              <li key={code} className="profile-role-badge">
                <Icon name={role.icon} size={16} />
                {role.label}
              </li>
            )
          })}
        </ul>
        <InfoTooltip label="Roller">Roller ve kurum bilgileri kullanıcının beyanıdır; doğrulanmış değildir.</InfoTooltip>
        </div>
      )}

      {rows.length > 0 && (
        <dl className="profile-detail-rows">
          {rows.map((row) => (
            <div key={row.key} className="profile-detail-row">
              <dt>
                <Icon name={row.icon} size={16} />
                {row.label}
              </dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

export default ProfileDetailsView
