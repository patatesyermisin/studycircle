// SearchableSelect için hazır seçenek listeleri (katalog ve sabit listelerden; bir kez üretilir).
import { DEPARTMENTS, getDepartment } from './catalog/departments'
import { TOPIC_TAGS } from './catalog/topicTags'
import { UNIVERSITIES, getUniversityByKey } from './catalog/universities'
import { COUNTRIES, getCountryName } from './countries'
import { EDUCATION_LEVELS, LANGUAGES, ROLES, getStagesForLevel } from './profileOptions'

export const COUNTRY_OPTIONS = COUNTRIES.map((country) => ({
  value: country.code,
  label: country.name,
  keywords: [country.code],
}))

export const LANGUAGE_OPTIONS = LANGUAGES.map((language) => ({
  value: language.code,
  label: language.name,
  keywords: [language.code],
}))

export const ROLE_OPTIONS = ROLES.map((role) => ({ value: role.code, label: role.label, icon: role.icon }))

export const EDUCATION_LEVEL_OPTIONS = EDUCATION_LEVELS.map((level) => ({ value: level.code, label: level.label }))

export const stageOptionsForLevel = (level) =>
  getStagesForLevel(level).map((stage) => ({ value: stage.code, label: stage.label }))

// Türkiye üniversiteleri önce (katalog sırası), sonra diğer ülkeler.
export const UNIVERSITY_OPTIONS = UNIVERSITIES.map((university) => ({
  value: university.id,
  label: university.name,
  keywords: university.aliases,
  group: university.countryCode === 'TR' ? 'Türkiye' : 'Diğer ülkeler',
  hint: university.countryCode === 'TR' ? undefined : getCountryName(university.countryCode),
}))

export const DEPARTMENT_OPTIONS = DEPARTMENTS.map((department) => ({
  value: department.id,
  label: department.name,
  keywords: department.aliases,
  group: department.group,
}))

export const TOPIC_TAG_OPTIONS = TOPIC_TAGS.map((tag) => ({
  value: tag.id,
  label: tag.name,
  keywords: tag.aliases,
  group: tag.category,
}))

export const departmentLabel = (id) => getDepartment(id)?.name ?? id

// Lobi filtresindeki üniversite seçeneği: katalog kurumuna alternatif adlar eklenir.
export function universityFacetKeywords(key) {
  return getUniversityByKey(key)?.aliases ?? []
}
