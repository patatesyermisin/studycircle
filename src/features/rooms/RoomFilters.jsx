import { useMemo, useState } from 'react'
import InfoTooltip from '../../components/InfoTooltip'
import SearchableSelect from '../../components/SearchableSelect'
import { getTopicTag } from '../../lib/catalog/topicTags'
import { getCountryName } from '../../lib/countries'
import { getLanguageName, getStageKeyLabel } from '../../lib/profileOptions'
import { countActiveFilters } from '../../lib/roomFilters'
import {
  EDUCATION_LEVEL_OPTIONS,
  ROLE_OPTIONS,
  TOPIC_TAG_OPTIONS,
  universityFacetKeywords,
} from '../../lib/selectOptions'

const MIN_FREE_OPTIONS = [1, 2, 3, 5].map((count) => ({ value: String(count), label: `En az ${count} boş yer` }))

const languageLabel = (code) => (code === 'unspecified' ? 'Belirtilmemiş' : getLanguageName(code))

// Sunucunun döndürdüğü seçenekleri (yalnızca açık lobilerde bulunan ve gizlilik kurallarına göre
// gösterilebilen değerler) SearchableSelect biçimine çevirir; lobi sayısı sağda gösterilir.
function facetOptions(items, getLabel, getKeywords) {
  return (items ?? []).map((item) => ({
    value: item.key,
    label: getLabel(item.key, item),
    keywords: getKeywords ? getKeywords(item.key) : undefined,
    hint: String(item.rooms),
  }))
}

function FilterField({ id, label, children }) {
  return (
    <div className="room-field">
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  )
}

function RoomFilters({ filters, facets, onChange, onClear }) {
  const [open, setOpen] = useState(false)
  const activeCount = countActiveFilters(filters)

  const options = useMemo(() => {
    const tagCounts = new Map((facets.topic_tag ?? []).map((item) => [item.key, item.rooms]))
    return {
      language: facetOptions(facets.language, languageLabel),
      country: facetOptions(facets.country, getCountryName, (code) => [code]),
      university: facetOptions(facets.university, (key, item) => item.label, universityFacetKeywords),
      company: facetOptions(facets.company, (key, item) => item.label),
      // Konu etiketlerinin tamamı listelenir; açık lobilerde kullanılanların sayısı sağda.
      topicTag: TOPIC_TAG_OPTIONS.map((option) => ({ ...option, hint: tagCounts.has(option.value) ? String(tagCounts.get(option.value)) : undefined })),
      stage: facetOptions(
        (facets.education_stage ?? []).filter(
          (item) => !filters.education_level || item.key.startsWith(`${filters.education_level}:`),
        ),
        getStageKeyLabel,
      ),
    }
  }, [facets, filters.education_level])

  function set(field) {
    return (value) => {
      const patch = { [field]: value }
      // Seviye değişince başka seviyeye ait sınıf filtresi temizlenir.
      if (field === 'education_level' && filters.education_stage && !filters.education_stage.startsWith(`${value}:`)) {
        patch.education_stage = ''
      }
      onChange({ ...filters, ...patch })
    }
  }

  function select(field, id, label, fieldOptions, extra = {}) {
    return (
      <FilterField id={id} label={label}>
        <SearchableSelect
          id={id}
          options={fieldOptions}
          value={filters[field]}
          onChange={set(field)}
          placeholder="Tümü"
          clearable
          clearLabel={`${label} filtresini temizle`}
          emptyText="Açık lobilerde bu bilgiyi paylaşan yok."
          {...extra}
        />
      </FilterField>
    )
  }

  return (
    <div className="room-filters">
      <div className="room-filters-bar">
        <button
          type="button"
          className="room-button"
          aria-expanded={open}
          aria-controls="room-filters-panel"
          onClick={() => setOpen((value) => !value)}
        >
          Filtreler{activeCount > 0 ? ` (${activeCount})` : ''}
        </button>
        <InfoTooltip label="Filtreler">
          Filtreler lobinin geneline bakar; farklı filtrelerin aynı kişide eşleşmesi gerekmez. Yalnızca herkese açık
          paylaşılan bilgiler kullanılır. Gizli bilgiler, ortaokul/lise okul ve sınıfları ve küçük gruplardaki kurum ve
          sınıf bilgileri dahil edilmez.
        </InfoTooltip>
        {activeCount > 0 && (
          <button type="button" className="room-link-button" onClick={onClear}>
            Filtreleri temizle
          </button>
        )}
      </div>

      {open && (
        <div id="room-filters-panel" className="room-filters-panel">
          {select('topic_tag', 'room-filter-topic', 'Çalışma konusu', options.topicTag, {
            searchPlaceholder: 'Konu ara (ör. Calculus, CNG, EEE)',
            valueLabel: (id) => getTopicTag(id)?.name ?? id,
          })}
          {select('language', 'room-filter-language', 'Çalışma dili', options.language, { searchPlaceholder: 'Dil ara' })}
          {select('country', 'room-filter-country', 'Katılımcı ülkesi', options.country, {
            searchPlaceholder: 'Ülke ara',
            valueLabel: getCountryName,
          })}
          {select('university', 'room-filter-university', 'Üniversite', options.university, {
            searchable: true,
            searchPlaceholder: 'Üniversite ara (ör. ODTÜ, METU)',
          })}
          {select('company', 'room-filter-company', 'Şirket', options.company, {
            searchable: true,
            searchPlaceholder: 'Şirket ara',
          })}
          {select('role', 'room-filter-role', 'Akademik / mesleki rol', ROLE_OPTIONS)}
          {select('education_level', 'room-filter-level', 'Eğitim seviyesi', EDUCATION_LEVEL_OPTIONS)}
          {(options.stage.length > 0 || filters.education_stage) &&
            select('education_stage', 'room-filter-stage', 'Sınıf / dönem', options.stage, { valueLabel: getStageKeyLabel })}
          {select('min_free', 'room-filter-free', 'Boş kapasite', MIN_FREE_OPTIONS, { placeholder: 'Fark etmez' })}
        </div>
      )}
    </div>
  )
}

export default RoomFilters
