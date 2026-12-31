'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  displayModel,
  formatPrice,
  getUnitConditionLabel,
  getUnitDefects,
  getUnitNetworkLabels,
  getUnitSimLabel,
  PublicUnit,
} from '../../lib/catalog'
import { whatsappLink } from '../../lib/contact'
import {
  CONDITION_GRADES,
  NETWORK_STATUS_OPTIONS,
  PRICE_PRESETS,
  SIM_CONFIG_OPTIONS,
} from '../../lib/inventory-options'

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'model-asc'

type FilterState = {
  brands: string[]
  conditions: string[]
  attributes: string[]
  simConfigs: string[]
  networkStatuses: string[]
  storages: string[]
  colours: string[]
  minPrice: string
  maxPrice: string
}

const EMPTY_FILTERS: FilterState = {
  brands: [],
  conditions: [],
  attributes: [],
  simConfigs: [],
  networkStatuses: [],
  storages: [],
  colours: [],
  minPrice: '',
  maxPrice: '',
}

const PAGE_SIZE = 18
const SEARCH_STOP_WORDS = new Set(['with', 'and', 'for', 'the', 'a', 'an', 'in', 'of', 'has', 'that'])

function capitalize(value: string | null) {
  if (!value) return null
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function toggleValue(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter(item => item !== value) : [...list, value]
}

function storageRank(value: string): number {
  const match = value.trim().toUpperCase().match(/^(\d+(?:\.\d+)?)\s*(MB|GB|TB)$/)
  if (!match) return Number.MAX_SAFE_INTEGER
  const amount = Number(match[1])
  const unit = match[2]
  if (unit === 'TB') return amount * 1024 * 1024
  if (unit === 'GB') return amount * 1024
  return amount
}

function unitAttributeAndIssueLabels(unit: PublicUnit): string[] {
  const sim = getUnitSimLabel(unit)
  const net = getUnitNetworkLabels(unit)
  const defects = getUnitDefects(unit)
  const seen = new Set<string>()
  const out: string[] = []
  const add = (value: string) => {
    const trimmed = value.trim()
    if (!trimmed) return
    const key = trimmed.toLowerCase()
    if (seen.has(key)) return
    seen.add(key)
    out.push(trimmed)
  }
  for (const attr of unit.attributes) add(attr)
  for (const defect of defects) add(defect)
  if (sim) add(sim)
  for (const status of net) add(status)
  return out
}

function unitExtraAttributes(unit: PublicUnit): string[] {
  const simLower = getUnitSimLabel(unit)?.toLowerCase() ?? ''
  const netLower = new Set(getUnitNetworkLabels(unit).map(item => item.toLowerCase()))
  const defectLower = new Set(getUnitDefects(unit).map(item => item.toLowerCase()))
  return unit.attributes.filter(attr => {
    const lower = attr.trim().toLowerCase()
    if (lower === simLower) return false
    if (lower === 'physical sim' && simLower === 'physical sim + esim') return false
    if (lower === 'esim' && simLower === 'physical sim + esim') return false
    if (netLower.has(lower)) return false
    if (defectLower.has(lower)) return false
    return true
  })
}

function buildSearchHaystack(unit: PublicUnit): string {
  return [
    displayModel(unit),
    unit.model.brand,
    unit.model.name,
    unit.model.category,
    unit.ref,
    unit.storage,
    unit.colour,
    unit.ram,
    unit.variant,
    getUnitConditionLabel(unit),
    unit.condition,
    getUnitSimLabel(unit),
    ...getUnitNetworkLabels(unit),
    ...unit.attributes,
    ...getUnitDefects(unit),
    unit.description,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

function matchesSearch(unit: PublicUnit, rawQuery: string): boolean {
  const trimmed = rawQuery.trim().toLowerCase()
  if (!trimmed) return true
  const haystack = buildSearchHaystack(unit)
  if (haystack.includes(trimmed)) return true
  const tokens = trimmed.split(/\s+/).filter(token => token.length > 0 && !SEARCH_STOP_WORDS.has(token))
  if (!tokens.length) return true
  return tokens.every(token => haystack.includes(token))
}

function matchesFilters(unit: PublicUnit, filters: FilterState): boolean {
  if (filters.brands.length > 0) {
    if (!unit.model.brand || !filters.brands.includes(unit.model.brand)) return false
  }
  if (filters.conditions.length > 0) {
    const label = getUnitConditionLabel(unit)
    if (!label || !filters.conditions.includes(label)) return false
  }
  if (filters.simConfigs.length > 0) {
    const sim = getUnitSimLabel(unit)
    if (!sim || !filters.simConfigs.includes(sim)) return false
  }
  if (filters.networkStatuses.length > 0) {
    const net = getUnitNetworkLabels(unit)
    if (!filters.networkStatuses.some(selected => net.includes(selected))) return false
  }
  if (filters.attributes.length > 0) {
    const labels = unitAttributeAndIssueLabels(unit).map(item => item.toLowerCase())
    if (!filters.attributes.some(selected => labels.includes(selected.toLowerCase()))) return false
  }
  if (filters.storages.length > 0) {
    if (!unit.storage || !filters.storages.includes(unit.storage)) return false
  }
  if (filters.colours.length > 0) {
    if (!unit.colour || !filters.colours.includes(unit.colour)) return false
  }
  if (filters.minPrice) {
    const min = Number(filters.minPrice)
    if (unit.price_naira === null || unit.price_naira < min) return false
  }
  if (filters.maxPrice) {
    const max = Number(filters.maxPrice)
    if (unit.price_naira === null || unit.price_naira > max) return false
  }
  return true
}

function countActiveFilters(filters: FilterState): number {
  return (
    filters.brands.length
    + filters.conditions.length
    + filters.attributes.length
    + filters.simConfigs.length
    + filters.networkStatuses.length
    + filters.storages.length
    + filters.colours.length
    + (filters.minPrice ? 1 : 0)
    + (filters.maxPrice ? 1 : 0)
  )
}

export function DeviceCard({ unit, preview = false }: { unit: PublicUnit; preview?: boolean }) {
  const photo = unit.media.find(item => item.is_primary && item.url)?.url
    ?? unit.media.find(item => item.view === 'front' && item.url)?.url
    ?? unit.media.find(item => item.url)?.url
  const conditionLabel = getUnitConditionLabel(unit)
  const simLabel = getUnitSimLabel(unit)
  const networkLabels = getUnitNetworkLabels(unit)
  const defects = getUnitDefects(unit)
  const extraAttrs = unitExtraAttributes(unit)
  const isAvailable = unit.status === 'available'
  const statusLabel = unit.status === 'sold' ? 'Sold' : unit.status === 'archived' ? 'Archived' : 'Available'
  const heading = [displayModel(unit), unit.storage].filter(Boolean).join(' — ')

  const content = (
    <>
      <div className="device-photo">
        {photo ? (
          <img src={photo} alt={`${heading}${unit.colour ? ` in ${unit.colour}` : ''}`} loading={preview ? 'eager' : 'lazy'} />
        ) : (
          <div className="device-photo-empty">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="6.5" y="2.8" width="11" height="18.4" rx="2.2" />
              <path d="M10 5.6h4M10.8 18.4h2.4" />
            </svg>
            <span>Photo coming soon</span>
          </div>
        )}
        <span className={`device-status ${isAvailable ? 'is-available' : 'is-unavailable'}`}>{statusLabel}</span>
        {conditionLabel && <span className="device-condition-badge">{conditionLabel}</span>}
      </div>

      <div className="device-card-body">
        <div className="device-card-title">
          <span className="device-category">{capitalize(unit.model.category) ?? 'Device'}</span>
          <span className="device-ref">{unit.ref || 'DRAFT'}</span>
        </div>

        <h2 className="device-heading">{heading}</h2>
        {unit.colour && <p className="device-colour">{unit.colour}{unit.variant ? ` · ${unit.variant}` : ''}</p>}

        <p className="device-price">{formatPrice(unit.price_naira)}</p>

        <div className="device-meta" aria-label="Device specifications">
          {unit.ram && <span>{unit.ram} RAM</span>}
          {simLabel && <span className="device-chip-sim">{simLabel}</span>}
          {networkLabels.map(value => (
            <span className="device-chip-network" key={`net-${value}`}>{value}</span>
          ))}
          {unit.battery_health && <span>Battery {unit.battery_health}</span>}
          {extraAttrs.map(value => (
            <span className="device-attribute" key={`attr-${value}`}>{value}</span>
          ))}
        </div>

        {defects.length > 0 && (
          <div className="device-issues" role="note" aria-label="Important defects or limitations">
            <strong>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M10 2.5 1.8 17h16.4L10 2.5Z" />
                <path d="M10 8v4M10 14.5h.01" />
              </svg>
              Important notice
            </strong>
            <ul>
              {defects.map(issue => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="device-card-footer">
          <span className="device-card-link">View details <span aria-hidden="true">↗</span></span>
          <span className="device-availability-note">{isAvailable ? 'In stock' : statusLabel}</span>
        </div>
      </div>
    </>
  )

  return preview
    ? <article className="device-card device-card-preview">{content}</article>
    : <Link className="device-card" href={`/devices/${unit.id}`}>{content}</Link>
}

export default function CatalogBrowser({
  units,
  failed,
  errorMessage,
}: {
  units: PublicUnit[]
  failed: boolean
  errorMessage?: string | null
}) {
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS)
  const [draftFilters, setDraftFilters] = useState<FilterState>(EMPTY_FILTERS)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  // Close drawer with Escape key and lock background scroll while open
  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [drawerOpen])

  // Derive available options dynamically from actual inventory
  const options = useMemo(() => {
    const brands = Array.from(new Set(units.map(u => u.model.brand).filter(Boolean) as string[])).sort()
    const rawConditions = Array.from(new Set(units.map(u => getUnitConditionLabel(u)).filter(Boolean) as string[]))
    const conditions = [
      ...CONDITION_GRADES.filter(grade => rawConditions.includes(grade)),
      ...rawConditions.filter(label => !(CONDITION_GRADES as readonly string[]).includes(label)).sort(),
    ]
    const allInventorySim = new Set(units.map(u => getUnitSimLabel(u)).filter(Boolean) as string[])
    const simConfigs = SIM_CONFIG_OPTIONS.filter(option => allInventorySim.has(option))
    const allInventoryNet = new Set(units.flatMap(u => getUnitNetworkLabels(u)))
    const networkStatuses = [
      ...NETWORK_STATUS_OPTIONS.filter(option => allInventoryNet.has(option)),
      ...Array.from(allInventoryNet).filter(label => !(NETWORK_STATUS_OPTIONS as readonly string[]).includes(label)).sort(),
    ]
    const rawAttributes = Array.from(new Set(units.flatMap(u => unitAttributeAndIssueLabels(u))))
    const attributes = rawAttributes.sort((a, b) => a.localeCompare(b))
    const storages = Array.from(new Set(units.map(u => u.storage).filter(Boolean) as string[])).sort(
      (a, b) => storageRank(a) - storageRank(b) || a.localeCompare(b),
    )
    const colours = Array.from(new Set(units.map(u => u.colour).filter(Boolean) as string[])).sort()

    return { brands, conditions, simConfigs, networkStatuses, attributes, storages, colours }
  }, [units])

  const filtered = useMemo(() => {
    const list = units.filter(unit => matchesSearch(unit, query) && matchesFilters(unit, filters))
    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') {
        const pa = a.price_naira && a.price_naira > 0 ? a.price_naira : Number.POSITIVE_INFINITY
        const pb = b.price_naira && b.price_naira > 0 ? b.price_naira : Number.POSITIVE_INFINITY
        return pa - pb
      }
      if (sortBy === 'price-desc') {
        const pa = a.price_naira && a.price_naira > 0 ? a.price_naira : -1
        const pb = b.price_naira && b.price_naira > 0 ? b.price_naira : -1
        return pb - pa
      }
      if (sortBy === 'model-asc') {
        return `${displayModel(a)} ${a.storage ?? ''}`.localeCompare(`${displayModel(b)} ${b.storage ?? ''}`)
      }
      const ta = a.updated_at ? Date.parse(a.updated_at) : 0
      const tb = b.updated_at ? Date.parse(b.updated_at) : 0
      return tb - ta
    })
  }, [filters, query, sortBy, units])

  const draftMatchCount = useMemo(
    () => units.filter(unit => matchesSearch(unit, query) && matchesFilters(unit, draftFilters)).length,
    [draftFilters, query, units],
  )

  const activeFilterCount = countActiveFilters(filters)
  const hasAnyActive = activeFilterCount > 0 || query.trim().length > 0
  const visibleUnits = filtered.slice(0, visibleCount)
  const hasMore = filtered.length > visibleCount

  const openDrawer = () => {
    setDraftFilters(filters)
    setDrawerOpen(true)
  }

  const applyDrawerFilters = () => {
    setFilters(draftFilters)
    setVisibleCount(PAGE_SIZE)
    setDrawerOpen(false)
  }

  const clearAll = () => {
    setQuery('')
    setFilters(EMPTY_FILTERS)
    setDraftFilters(EMPTY_FILTERS)
    setVisibleCount(PAGE_SIZE)
  }

  const removeFilterChip = (category: keyof FilterState, value?: string) => {
    setVisibleCount(PAGE_SIZE)
    setFilters(current => {
      if (category === 'minPrice' || category === 'maxPrice') {
        return { ...current, [category]: '' }
      }
      return { ...current, [category]: current[category].filter(item => item !== value) }
    })
  }

  const activeChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; onRemove: () => void }> = []
    for (const v of filters.brands) chips.push({ key: `brand-${v}`, label: v, onRemove: () => removeFilterChip('brands', v) })
    for (const v of filters.conditions) chips.push({ key: `cond-${v}`, label: v, onRemove: () => removeFilterChip('conditions', v) })
    for (const v of filters.simConfigs) chips.push({ key: `sim-${v}`, label: v, onRemove: () => removeFilterChip('simConfigs', v) })
    for (const v of filters.networkStatuses) chips.push({ key: `net-${v}`, label: v, onRemove: () => removeFilterChip('networkStatuses', v) })
    for (const v of filters.attributes) chips.push({ key: `attr-${v}`, label: v, onRemove: () => removeFilterChip('attributes', v) })
    for (const v of filters.storages) chips.push({ key: `stor-${v}`, label: v, onRemove: () => removeFilterChip('storages', v) })
    for (const v of filters.colours) chips.push({ key: `col-${v}`, label: v, onRemove: () => removeFilterChip('colours', v) })
    if (filters.minPrice) {
      chips.push({ key: 'min-price', label: `Min ₦${Number(filters.minPrice).toLocaleString('en-NG')}`, onRemove: () => removeFilterChip('minPrice') })
    }
    if (filters.maxPrice) {
      chips.push({ key: 'max-price', label: `Max ₦${Number(filters.maxPrice).toLocaleString('en-NG')}`, onRemove: () => removeFilterChip('maxPrice') })
    }
    return chips
  }, [filters])

  if (failed) {
    return (
      <div className="catalog-empty catalog-error" role="alert">
        <p className="kicker">Unable to reach inventory</p>
        <h2>We couldn’t load the live device list.</h2>
        <p>This is a temporary database connection or configuration issue, not an empty shelf. Message us on WhatsApp and we’ll check live stock for you.</p>
        {errorMessage && (
          <details className="catalog-error-detail">
            <summary>Technical details</summary>
            <code>{errorMessage}</code>
          </details>
        )}
        <div className="empty-actions">
          <a className="primary-button" href={whatsappLink('Hi Musthine, please help me check what devices are available.')}>
            Ask on WhatsApp <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    )
  }

  if (!units.length) {
    return (
      <div className="catalog-empty">
        <p className="kicker">No units published yet</p>
        <h2>Verified devices will appear here once published.</h2>
        <p>Every device stays private as a draft until its condition, selling price and real photographs have been confirmed by the Musthine team.</p>
        <div className="empty-actions">
          <Link className="primary-button" href="/request">Request a gadget <span aria-hidden="true">↗</span></Link>
          <a className="text-link" href={whatsappLink('Hi Musthine, what devices do you have available?')}>Ask what is available <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    )
  }

  const toggleDraft = (key: 'brands' | 'conditions' | 'attributes' | 'simConfigs' | 'networkStatuses' | 'storages' | 'colours', value: string) => {
    setDraftFilters(current => ({ ...current, [key]: toggleValue(current[key], value) }))
  }

  return (
    <div className="catalog-discovery">
      {/* Search + Filter trigger bar */}
      <div className="catalog-search-row">
        <div className="catalog-search-box">
          <svg className="catalog-search-icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.8-3.8" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={event => { setQuery(event.target.value); setVisibleCount(PAGE_SIZE) }}
            placeholder="Search iPhone 15 Pro, 128GB, eSIM, No Face ID, IDM, UK Used…"
            aria-label="Search available devices"
          />
          {query && (
            <button
              type="button"
              className="catalog-search-clear"
              onClick={() => { setQuery(''); setVisibleCount(PAGE_SIZE) }}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <button
          type="button"
          className={`catalog-filter-trigger${activeFilterCount > 0 ? ' has-active' : ''}`}
          onClick={openDrawer}
          aria-expanded={drawerOpen}
          aria-controls="catalog-filter-drawer"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
          <span>Filters</span>
          {activeFilterCount > 0 && <b className="catalog-filter-badge">{activeFilterCount}</b>}
        </button>
      </div>

      {/* Active filter chips */}
      {hasAnyActive && (
        <div className="catalog-active-chips" aria-label="Active filters">
          {query.trim() && (
            <button type="button" className="active-chip" onClick={() => setQuery('')}>
              <span>Search: “{query.trim()}”</span>
              <i aria-hidden="true">×</i>
            </button>
          )}
          {activeChips.map(chip => (
            <button type="button" className="active-chip" key={chip.key} onClick={chip.onRemove}>
              <span>{chip.label}</span>
              <i aria-hidden="true">×</i>
            </button>
          ))}
          <button type="button" className="clear-all-link" onClick={clearAll}>
            Clear all filters
          </button>
        </div>
      )}

      {/* Results toolbar */}
      <div className="catalog-results-bar">
        <p className="catalog-count">
          Showing <strong>{filtered.length}</strong> of {units.length} available {units.length === 1 ? 'device' : 'devices'}
          <span> · Prices shown in ₦</span>
        </p>
        <label className="catalog-sort">
          <span>Sort by</span>
          <select value={sortBy} onChange={event => setSortBy(event.target.value as SortOption)}>
            <option value="newest">Newest Added</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="model-asc">Model Name</option>
          </select>
        </label>
      </div>

      {/* Product grid */}
      {filtered.length > 0 ? (
        <>
          <div className="device-grid">
            {visibleUnits.map(unit => <DeviceCard key={unit.id} unit={unit} />)}
          </div>
          {hasMore && (
            <div className="catalog-load-more">
              <button type="button" className="secondary-button" onClick={() => setVisibleCount(count => count + PAGE_SIZE)}>
                Show more devices ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="catalog-empty catalog-no-match">
          <p className="kicker">No matching devices</p>
          <h2>Nothing on the current shelf matches those filters.</h2>
          <p>Try removing one or two filters, searching a shorter term (like “iPhone 15”), or send us a request and we’ll check for you.</p>
          <div className="empty-actions">
            <button type="button" className="primary-button" onClick={clearAll}>
              Clear search &amp; filters
            </button>
            <Link className="text-link" href="/request">Request a gadget <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      )}

      {/* Filter Drawer (side drawer on desktop, bottom sheet on mobile) */}
      {drawerOpen && (
        <div className="filter-overlay" onClick={() => setDrawerOpen(false)}>
          <aside
            id="catalog-filter-drawer"
            className="filter-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Filter devices"
            onClick={event => event.stopPropagation()}
          >
            <header className="filter-drawer-head">
              <div>
                <p className="kicker">Refine shelf</p>
                <h2>Filter devices</h2>
              </div>
              <button type="button" className="filter-close-btn" onClick={() => setDrawerOpen(false)} aria-label="Close filters">
                ×
              </button>
            </header>

            <div className="filter-drawer-body">
              <p className="filter-logic-note">Select multiple options inside a category to match any of them. Different categories combine together.</p>

              {/* A. Brand */}
              {options.brands.length > 0 && (
                <fieldset className="filter-group">
                  <legend>Brand</legend>
                  <div className="filter-options">
                    {options.brands.map(value => (
                      <label className="filter-check" key={value}>
                        <input type="checkbox" checked={draftFilters.brands.includes(value)} onChange={() => toggleDraft('brands', value)} />
                        <span>{value}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {/* B. Condition */}
              {options.conditions.length > 0 && (
                <fieldset className="filter-group">
                  <legend>Condition</legend>
                  <div className="filter-options">
                    {options.conditions.map(value => (
                      <label className="filter-check" key={value}>
                        <input type="checkbox" checked={draftFilters.conditions.includes(value)} onChange={() => toggleDraft('conditions', value)} />
                        <span>{value}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {/* C. Attributes & Issues */}
              {options.attributes.length > 0 && (
                <fieldset className="filter-group">
                  <legend>Attributes &amp; issues</legend>
                  <div className="filter-options">
                    {options.attributes.map(value => (
                      <label className="filter-check" key={value}>
                        <input type="checkbox" checked={draftFilters.attributes.includes(value)} onChange={() => toggleDraft('attributes', value)} />
                        <span>{value}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {/* D. SIM Configuration */}
              {options.simConfigs.length > 0 && (
                <fieldset className="filter-group">
                  <legend>SIM configuration</legend>
                  <div className="filter-options">
                    {options.simConfigs.map(value => (
                      <label className="filter-check" key={value}>
                        <input type="checkbox" checked={draftFilters.simConfigs.includes(value)} onChange={() => toggleDraft('simConfigs', value)} />
                        <span>{value}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {/* E. Network Status */}
              {options.networkStatuses.length > 0 && (
                <fieldset className="filter-group">
                  <legend>Network status</legend>
                  <div className="filter-options">
                    {options.networkStatuses.map(value => (
                      <label className="filter-check" key={value}>
                        <input type="checkbox" checked={draftFilters.networkStatuses.includes(value)} onChange={() => toggleDraft('networkStatuses', value)} />
                        <span>{value}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {/* F. Storage */}
              {options.storages.length > 0 && (
                <fieldset className="filter-group">
                  <legend>Storage</legend>
                  <div className="filter-options filter-options-grid">
                    {options.storages.map(value => (
                      <label className="filter-check filter-check-pill" key={value}>
                        <input type="checkbox" checked={draftFilters.storages.includes(value)} onChange={() => toggleDraft('storages', value)} />
                        <span>{value}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {/* G. Price Range */}
              <fieldset className="filter-group">
                <legend>Price range (₦)</legend>
                <div className="filter-price-inputs">
                  <label>
                    <span>Minimum</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={draftFilters.minPrice}
                      onChange={event => setDraftFilters(curr => ({ ...curr, minPrice: event.target.value.replace(/\D/g, '') }))}
                      placeholder="e.g. 300000"
                    />
                  </label>
                  <label>
                    <span>Maximum</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={draftFilters.maxPrice}
                      onChange={event => setDraftFilters(curr => ({ ...curr, maxPrice: event.target.value.replace(/\D/g, '') }))}
                      placeholder="e.g. 900000"
                    />
                  </label>
                </div>
                <div className="filter-price-presets">
                  {PRICE_PRESETS.map(preset => {
                    const active = draftFilters.minPrice === preset.min && draftFilters.maxPrice === preset.max
                    return (
                      <button
                        type="button"
                        key={preset.label}
                        className={`preset-btn${active ? ' is-active' : ''}`}
                        onClick={() => setDraftFilters(curr => ({
                          ...curr,
                          minPrice: active ? '' : preset.min,
                          maxPrice: active ? '' : preset.max,
                        }))}
                      >
                        {preset.label}
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              {/* H. Colour */}
              {options.colours.length > 0 && (
                <fieldset className="filter-group">
                  <legend>Colour</legend>
                  <div className="filter-options filter-options-grid">
                    {options.colours.map(value => (
                      <label className="filter-check filter-check-pill" key={value}>
                        <input type="checkbox" checked={draftFilters.colours.includes(value)} onChange={() => toggleDraft('colours', value)} />
                        <span>{value}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {/* I. Availability */}
              <div className="filter-availability-info">
                <strong>Availability</strong>
                <p>Only published, available devices are displayed as purchasable inventory.</p>
              </div>
            </div>

            <footer className="filter-drawer-foot">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setDraftFilters(EMPTY_FILTERS)}
                disabled={countActiveFilters(draftFilters) === 0}
              >
                Clear all
              </button>
              <button type="button" className="primary-button" onClick={applyDrawerFilters}>
                Show {draftMatchCount} {draftMatchCount === 1 ? 'device' : 'devices'}
              </button>
            </footer>
          </aside>
        </div>
      )}
    </div>
  )
}
