import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { buildSearchTerms, normalizeSearch, scoreTerms } from '../lib/textSearch'
import Icon from './Icon'
import './SearchableSelect.css'

const MAX_HEIGHT = 280
const SEARCH_THRESHOLD = 8

// Ortak seçim bileşeni (tekli/çoklu). Liste en fazla ~280px yüksekliğindedir ve kendi içinde kayar;
// uzun listelerde arama kutusu vardır (Türkçe karakter ve büyük/küçük harf duyarsız; alternatif adlar
// da aranır). Liste body'ye çizilir ve ekrana göre konumlanır: kartların altında kesilmez, yer yoksa
// yukarı açılır. Dışarı tıklama, Escape ve Tab kapatır; ok tuşları, Home/End ve Enter çalışır.
// NOT: <dialog> içinde kullanılmamalı (body'ye çizilen liste modalın altında kalır).
//
// options: [{ value, label, keywords?, group?, icon?, hint?, disabled? }]
// value: tekli seçimde string ('' = seçilmedi), çoklu seçimde string[]
// allowCustom: arama metni listede yoksa "… ekle" seçeneği; seçilince onCustom(metin) çağrılır.
function SearchableSelect({
  id,
  options,
  value,
  onChange,
  multiple = false,
  maxSelected,
  placeholder = 'Seç',
  searchPlaceholder = 'Ara',
  searchable,
  allowCustom = false,
  customLabel = (text) => `Listede yok: “${text}” olarak ekle`,
  onCustom,
  valueLabel,
  emptyText = 'Sonuç bulunamadı.',
  disabled = false,
  clearable = false,
  clearLabel = 'Seçimi temizle',
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
}) {
  const autoId = useId()
  const baseId = id ?? `select-${autoId}`
  const listId = `${baseId}-list`
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const triggerRef = useRef(null)
  const popoverRef = useRef(null)
  const searchRef = useRef(null)
  const listRef = useRef(null)

  const selectedValues = useMemo(
    () => (multiple ? (Array.isArray(value) ? value : []) : value ? [value] : []),
    [multiple, value],
  )
  const selectedSet = useMemo(() => new Set(selectedValues), [selectedValues])
  const showSearch = searchable ?? (options.length > SEARCH_THRESHOLD || allowCustom)
  const limitReached = multiple && maxSelected != null && selectedValues.length >= maxSelected

  const indexed = useMemo(
    () => options.map((option, order) => ({ option, order, terms: buildSearchTerms(option.label, option.keywords) })),
    [options],
  )
  const optionByValue = useMemo(() => new Map(options.map((option) => [option.value, option])), [options])

  const normalizedQuery = normalizeSearch(query)
  const filtered = useMemo(() => {
    if (!normalizedQuery) return indexed.map((entry) => entry.option)
    return indexed
      .map((entry) => ({ ...entry, score: scoreTerms(entry.terms, normalizedQuery) }))
      .filter((entry) => entry.score !== -1)
      .sort((a, b) => a.score - b.score || a.order - b.order)
      .map((entry) => entry.option)
  }, [indexed, normalizedQuery])

  const trimmedQuery = query.trim()
  const showCustom =
    allowCustom &&
    trimmedQuery.length > 0 &&
    !filtered.some((option) => normalizeSearch(option.label) === normalizedQuery)
  // Klavye ile gezilebilen satırlar: seçenekler + (varsa) "ekle" satırı.
  const rows = showCustom ? [...filtered, { value: '__custom__', label: customLabel(trimmedQuery), custom: true }] : filtered
  const safeActive = Math.min(activeIndex, Math.max(rows.length - 1, 0))

  function labelFor(optionValue) {
    return optionByValue.get(optionValue)?.label ?? (valueLabel ? valueLabel(optionValue) : optionValue)
  }

  function openList() {
    if (disabled) return
    setQuery('')
    const firstSelected = options.findIndex((option) => selectedSet.has(option.value))
    setActiveIndex(firstSelected === -1 ? 0 : firstSelected)
    setOpen(true)
  }

  function closeList(focusTrigger) {
    setOpen(false)
    if (focusTrigger) triggerRef.current?.focus()
  }

  function choose(row) {
    if (!row || row.disabled) return
    if (row.custom) {
      onCustom?.(trimmedQuery)
      closeList(true)
      return
    }
    if (multiple) {
      if (selectedSet.has(row.value)) onChange(selectedValues.filter((item) => item !== row.value))
      else if (!limitReached) onChange([...selectedValues, row.value])
      return
    }
    onChange(row.value)
    closeList(true)
  }

  // Konum: tetikleyicinin altına (yer yoksa üstüne), ekran içinde kalacak şekilde. State yerine
  // doğrudan stil yazılır (her kaydırmada yeniden render olmaz).
  useLayoutEffect(() => {
    if (!open) return undefined
    function place() {
      const trigger = triggerRef.current
      const popover = popoverRef.current
      if (!trigger || !popover) return
      const rect = trigger.getBoundingClientRect()
      const viewportWidth = document.documentElement.clientWidth
      const viewportHeight = window.innerHeight
      const width = Math.min(Math.max(rect.width, 240), viewportWidth - 16)
      const left = Math.min(Math.max(8, rect.left), viewportWidth - width - 8)
      const height = Math.min(popover.scrollHeight, MAX_HEIGHT + 60)
      const spaceBelow = viewportHeight - rect.bottom - 8
      const spaceAbove = rect.top - 8
      const openUp = spaceBelow < Math.min(height, 200) && spaceAbove > spaceBelow
      popover.style.width = `${width}px`
      popover.style.left = `${left}px`
      popover.style.maxHeight = `${Math.max(140, Math.min(MAX_HEIGHT + 60, openUp ? spaceAbove : spaceBelow))}px`
      if (openUp) {
        popover.style.top = ''
        popover.style.bottom = `${viewportHeight - rect.top + 4}px`
      } else {
        popover.style.bottom = ''
        popover.style.top = `${rect.bottom + 4}px`
      }
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, rows.length])

  // Açılınca odak arama kutusuna (yoksa listeye); dışarı tıklayınca kapanır.
  useEffect(() => {
    if (!open) return undefined
    const focusTarget = searchRef.current ?? listRef.current
    focusTarget?.focus()
    function handlePointerDown(event) {
      if (triggerRef.current?.contains(event.target) || popoverRef.current?.contains(event.target)) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    document.getElementById(`${baseId}-opt-${safeActive}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, safeActive, baseId])

  function handleListKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex(Math.min(safeActive + 1, rows.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex(Math.max(safeActive - 1, 0))
    } else if (event.key === 'Home' && event.target !== searchRef.current) {
      event.preventDefault()
      setActiveIndex(0)
    } else if (event.key === 'End' && event.target !== searchRef.current) {
      event.preventDefault()
      setActiveIndex(rows.length - 1)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      choose(rows[safeActive])
    } else if (event.key === ' ' && event.target !== searchRef.current) {
      event.preventDefault()
      choose(rows[safeActive])
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      closeList(true)
    } else if (event.key === 'Tab') {
      closeList(false)
    }
  }

  function handleTriggerKeyDown(event) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      openList()
    }
  }

  const triggerText = multiple
    ? selectedValues.length > 0
      ? `${selectedValues.length} seçildi`
      : placeholder
    : value
      ? labelFor(value)
      : placeholder
  const activeId = rows.length > 0 ? `${baseId}-opt-${safeActive}` : undefined

  return (
    <div className={`searchable-select${disabled ? ' searchable-select--disabled' : ''}`}>
      <div className="searchable-select-row">
        <button
          ref={triggerRef}
          id={baseId}
          type="button"
          className={`searchable-select-trigger${!value || (multiple && selectedValues.length === 0) ? ' searchable-select-trigger--empty' : ''}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-describedby={describedBy}
          aria-invalid={ariaInvalid}
          disabled={disabled}
          onClick={() => (open ? closeList(false) : openList())}
          onKeyDown={handleTriggerKeyDown}
        >
          <span className="searchable-select-value">{triggerText}</span>
          <Icon name="chevronDown" size={18} className="searchable-select-chevron" />
        </button>
        {clearable && !multiple && value && !disabled && (
          <button type="button" className="searchable-select-clear" aria-label={clearLabel} onClick={() => onChange('')}>
            ×
          </button>
        )}
      </div>

      {multiple && selectedValues.length > 0 && (
        <ul className="searchable-select-chips" aria-label="Seçilenler">
          {selectedValues.map((item) => (
            <li key={item} className="searchable-select-chip">
              {labelFor(item)}
              <button
                type="button"
                className="searchable-select-chip-remove"
                aria-label={`${labelFor(item)} seçimini kaldır`}
                disabled={disabled}
                onClick={() => onChange(selectedValues.filter((selected) => selected !== item))}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {open &&
        createPortal(
          <div ref={popoverRef} className="searchable-select-popover" onKeyDown={handleListKeyDown}>
            {showSearch && (
              <div className="searchable-select-search">
                <Icon name="search" size={16} />
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  aria-controls={listId}
                  aria-activedescendant={activeId}
                  autoComplete="off"
                  spellCheck="false"
                  maxLength={80}
                  onChange={(event) => {
                    setQuery(event.target.value)
                    setActiveIndex(0)
                  }}
                />
              </div>
            )}
            {multiple && maxSelected != null && (
              <p className="searchable-select-limit">
                {selectedValues.length}/{maxSelected} seçildi
              </p>
            )}
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-labelledby={baseId}
              aria-multiselectable={multiple || undefined}
              aria-activedescendant={showSearch ? undefined : activeId}
              tabIndex={showSearch ? -1 : 0}
              className="searchable-select-list"
              style={{ maxHeight: MAX_HEIGHT }}
            >
              {rows.length === 0 && <li className="searchable-select-empty">{emptyText}</li>}
              {rows.map((row, index) => {
                const selected = selectedSet.has(row.value)
                const optionDisabled = row.disabled || (!selected && limitReached && !row.custom)
                // Grup başlığı yalnızca arama yokken ve grup değiştiğinde.
                const showGroup = !normalizedQuery && row.group && (index === 0 || rows[index - 1].group !== row.group)
                return (
                  <li key={`${row.value}-${index}`} role="presentation">
                    {showGroup && (
                      <div className="searchable-select-group" role="presentation">
                        {row.group}
                      </div>
                    )}
                    <div
                      id={`${baseId}-opt-${index}`}
                      role="option"
                      aria-selected={selected}
                      aria-disabled={optionDisabled || undefined}
                      className={`searchable-select-option${index === safeActive ? ' searchable-select-option--active' : ''}${selected ? ' searchable-select-option--selected' : ''}${row.custom ? ' searchable-select-option--custom' : ''}`}
                      onPointerMove={() => index !== safeActive && setActiveIndex(index)}
                      onClick={() => !optionDisabled && choose(row)}
                    >
                      <span className="searchable-select-check" aria-hidden="true">
                        {selected ? '✓' : ''}
                      </span>
                      {row.icon && <Icon name={row.icon} size={16} />}
                      <span className="searchable-select-option-label">{row.label}</span>
                      {row.hint != null && <span className="searchable-select-hint">{row.hint}</span>}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>,
          document.body,
        )}
    </div>
  )
}

export default SearchableSelect
