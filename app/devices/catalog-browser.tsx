'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { displayModel, formatPrice, PublicUnit } from '../../lib/catalog'
import { whatsappLink } from '../../lib/contact'

function label(value: string | null) {
  if (!value) return null
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function DeviceCard({ unit, preview = false }: { unit: PublicUnit; preview?: boolean }) {
  const photo = unit.media.find(item => item.is_primary)?.url ?? unit.media.find(item => item.view === 'front')?.url ?? unit.media.find(item => item.url)?.url
  const content = <>
      <div className="device-photo">
        {photo ? <img src={photo} alt={`${displayModel(unit)} front view`} /> : <span>Photo coming soon</span>}
        <span className="device-status">{unit.status === 'sold' ? 'Sold' : unit.status === 'archived' ? 'Archived' : 'Available'}</span>
      </div>
      <div className="device-card-body">
        <div className="device-card-title"><span className="device-category">{label(unit.model.category) ?? 'Device'}</span><span className="device-ref">{unit.ref}</span></div>
        <h2>{displayModel(unit)}</h2>
        <p className="device-price">{formatPrice(unit.price_naira)}</p>
        {unit.condition && <p className="device-condition">Condition: {label(unit.condition)}</p>}
        <div className="device-meta">
          {unit.storage && <span>{unit.storage}</span>}
          {unit.ram && <span>{unit.ram} RAM</span>}
          {unit.colour && <span>{unit.colour}</span>}
          {unit.battery_health && <span>{unit.battery_health} battery</span>}
          {unit.attributes.map(value => <span className="device-attribute" key={value}>{value}</span>)}
        </div>
        {unit.issues.length > 0 && <div className="device-issues"><strong>Known issues</strong><ul>{unit.issues.map(issue => <li key={issue}>{issue}</li>)}</ul></div>}
        <p className="device-card-link">See photos, marks and test results <span aria-hidden="true">↗</span></p>
      </div>
    </>
  return preview
    ? <article className="device-card device-card-preview">{content}</article>
    : <Link className="device-card" href={`/devices/${unit.id}`}>{content}</Link>
}

export default function CatalogBrowser({ units, failed }: { units: PublicUnit[]; failed: boolean }) {
  const [query, setQuery] = useState('')
  const [condition, setCondition] = useState('all')
  const [brand, setBrand] = useState('all')
  const [selectedAttributes, setSelectedAttributes] = useState<string[]>([])
  const [storage, setStorage] = useState('all')
  const [colour, setColour] = useState('all')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  const conditions = useMemo(() => Array.from(new Set(units.map(unit => unit.condition).filter(Boolean))) as string[], [units])
  const brands = useMemo(() => Array.from(new Set(units.map(unit => unit.model.brand).filter(Boolean))) as string[], [units])
  const attributes = useMemo(() => Array.from(new Set(units.flatMap(unit => unit.attributes))), [units])
  const storages = useMemo(() => Array.from(new Set(units.map(unit => unit.storage).filter(Boolean))) as string[], [units])
  const colours = useMemo(() => Array.from(new Set(units.map(unit => unit.colour).filter(Boolean))) as string[], [units])
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return units.filter(unit => {
      const searchable = [displayModel(unit), unit.ref, unit.storage, unit.colour, unit.condition, unit.ram, unit.variant, ...unit.attributes, ...unit.issues].filter(Boolean).join(' ').toLowerCase()
      return (!needle || searchable.includes(needle))
        && (condition === 'all' || unit.condition === condition)
        && (brand === 'all' || unit.model.brand === brand)
        && selectedAttributes.every(attribute => unit.attributes.includes(attribute))
        && (storage === 'all' || unit.storage === storage)
        && (colour === 'all' || unit.colour === colour)
        && (!minPrice || (unit.price_naira !== null && unit.price_naira >= Number(minPrice)))
        && (!maxPrice || (unit.price_naira !== null && unit.price_naira <= Number(maxPrice)))
    })
  }, [brand, colour, condition, maxPrice, minPrice, query, selectedAttributes, storage, units])

  if (failed) {
    return <div className="catalog-empty catalog-error"><p className="kicker">A quick pause</p><h2>We couldn’t load the live stock.</h2><p>Send us what you’re looking for on WhatsApp and we’ll check the current shelf.</p><a className="primary-button" href={whatsappLink('Hi Musthine, please help me find a device.')}>Ask on WhatsApp <span aria-hidden="true">↗</span></a></div>
  }

  if (!units.length) {
    return <div className="catalog-empty"><p className="kicker">No units published yet</p><h2>The next exact device will appear here.</h2><p>We list a device after its condition, customer price and at least one photograph have been confirmed. If you need something now, request it and we’ll check.</p><div className="empty-actions"><Link className="primary-button" href="/request">Request a gadget <span aria-hidden="true">↗</span></Link><a className="text-link" href={whatsappLink('Hi Musthine, what devices do you have available?')}>Ask what is available <span aria-hidden="true">↗</span></a></div></div>
  }

  return <>
    <div className="catalog-tools catalog-tools-rich">
      <label className="search-field"><span>Search devices</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="iPhone 15 Pro, 128GB, eSIM…" /></label>
      <label className="filter-field"><span>Brand</span><select value={brand} onChange={event => setBrand(event.target.value)}><option value="all">All brands</option>{brands.map(value => <option key={value}>{value}</option>)}</select></label>
      <label className="filter-field"><span>Condition</span><select value={condition} onChange={event => setCondition(event.target.value)}><option value="all">All conditions</option>{conditions.map(value => <option key={value} value={value}>{label(value)}</option>)}</select></label>
      <label className="filter-field"><span>Required attributes (choose several)</span><select multiple size={Math.min(5, Math.max(2, attributes.length))} value={selectedAttributes} onChange={event => setSelectedAttributes(Array.from(event.target.selectedOptions, option => option.value))}>{attributes.map(value => <option key={value}>{value}</option>)}</select></label>
      <label className="filter-field"><span>Storage</span><select value={storage} onChange={event => setStorage(event.target.value)}><option value="all">All storage</option>{storages.map(value => <option key={value}>{value}</option>)}</select></label>
      <label className="filter-field"><span>Colour</span><select value={colour} onChange={event => setColour(event.target.value)}><option value="all">All colours</option>{colours.map(value => <option key={value}>{value}</option>)}</select></label>
      <label className="filter-field"><span>Minimum price (₦)</span><input value={minPrice} onChange={event => setMinPrice(event.target.value.replace(/\D/g, ''))} inputMode="numeric" placeholder="Any price" /></label>
      <label className="filter-field"><span>Maximum price (₦)</span><input value={maxPrice} onChange={event => setMaxPrice(event.target.value.replace(/\D/g, ''))} inputMode="numeric" placeholder="Any price" /></label>
    </div>
    <p className="catalog-count">Showing {filtered.length} of {units.length} live {units.length === 1 ? 'unit' : 'units'} <span>· Prices and availability can change; confirm on WhatsApp.</span></p>
    {filtered.length ? <div className="device-grid">{filtered.map(unit => <DeviceCard key={unit.id} unit={unit} />)}</div> : <div className="catalog-empty catalog-no-match"><p className="kicker">No exact match</p><h2>We don’t have that unit live right now.</h2><p>Tell us the model, storage and budget. We’ll check rather than guess.</p><Link className="primary-button" href="/request">Request it and we’ll check <span aria-hidden="true">↗</span></Link></div>}
  </>
}
