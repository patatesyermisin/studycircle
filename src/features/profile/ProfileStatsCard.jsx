import { useState } from 'react'
import Card from '../../components/Card'
import Icon from '../../components/Icon'
import useStudyStats from '../../hooks/useStudyStats'
import { VISIBILITY_OPTIONS } from '../../lib/profileOptions'
import { getSocialErrorMessage } from '../../lib/socialErrors'
import { setMyStatsVisibility } from '../../lib/statsApi'
import ProfileStatsGrid from '../stats/ProfileStatsGrid'

// Profilim → çalışma istatistiklerin (hepsi sana görünür) ve başkalarına gösterilip gösterilmeyeceği.
// Varsayılan "Yalnızca ben"; gizliyse sunucu istatistikleri başkalarına hiç göndermez.
function ProfileStatsCard() {
  const { stats, status, error, reload } = useStudyStats()
  const [visibility, setVisibility] = useState(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const current = visibility ?? stats?.statsVisibility ?? 'only_me'

  async function handleChange(event) {
    const next = event.target.value
    setSaving(true)
    setMessage('')
    const { error: saveError } = await setMyStatsVisibility(next)
    setSaving(false)
    if (saveError) {
      setMessage(getSocialErrorMessage(saveError, 'Paylaşım ayarı kaydedilemedi. Lütfen tekrar dene.'))
      return
    }
    setVisibility(next)
    setMessage('Paylaşım ayarı kaydedildi.')
  }

  return (
    <Card className="profile-stats-card" aria-labelledby="profile-stats-title">
      <h2 id="profile-stats-title" className="card-title">
        <Icon name="chart" size={22} />
        Çalışma istatistiklerim
      </h2>

      {status === 'loading' && <div className="skeleton profile-stats-skeleton" aria-label="Yükleniyor" />}
      {status === 'error' && (
        <div className="state-panel" role="alert">
          <p>{error}</p>
          <button type="button" className="room-button" onClick={reload}>
            Tekrar dene
          </button>
        </div>
      )}
      {status === 'ready' && stats && <ProfileStatsGrid summary={stats} />}

      <div className="profile-visibility">
        <label htmlFor="profile-stats-visibility">
          <Icon name="lock" size={16} />
          İstatistiklerimi kimler görebilir
        </label>
        <select
          id="profile-stats-visibility"
          value={current}
          disabled={saving || status !== 'ready'}
          onChange={handleChange}
        >
          {VISIBILITY_OPTIONS.map((option) => (
            <option key={option.code} value={option.code}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <p className="profile-hint" role="status">
        {message || 'Başkaları yalnızca bu özeti görür; çalışma geçmişin gösterilmez.'}
      </p>
    </Card>
  )
}

export default ProfileStatsCard
