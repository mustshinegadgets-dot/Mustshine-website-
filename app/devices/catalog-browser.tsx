'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { displayModel, formatPrice, PublicUnit } from '../../lib/catalog'

function label(value: string | null) {
  if (!value) return null
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function DeviceCard({ unit }: { unit: PublicUnit }) {
  const photo = unit.media.find(item => item.view === 'front')?.url ?? unit.media.find(item => item.url)?.url
  return (
    <Link className="device-card" href={`/devices/${unit.id}`}>
      <div className="device-photo">
        {photo ? <img src={photo} alt={`${displayModel(unit)} front view`} /> : <span>Photo coming soon</span>}
        <span className="device-status">Available</span>
      </div>
      <div className="device-card-body">
        <div className="device-card-title"><span className="device-category">{label(unit.model.category) ?? 'Device'}</span><span className="device-ref">{unit.ref}</span></div>
        <h2>{displayModel(unit)}</h2>
        <p className="device-price">{formatPrice(unit.price_naira)}</p>
        <div className="device-meta">
          {unit.storage && <span>{unit.storage}</span>}
          {unit.colour && <span>{unit.colour}</span>}
          {unit.battery_health && <span>{unit.battery_health} battery</span>}
        </div>
        <p className="device-card-link">See photos, marks and test results <span aria-hidden="true">↗</span></p>
      </div>
    </Link>
  )
}

export default function CatalogBrowser({ units, failed }: { units: PublicUnit[]; failed: boolean }) {
  const [query, setQuery] = useState('')
  const [condition, setCondition] = useState('all')

  const conditions = useMemo(() => Array.from(new Set(units.map(unit => unit.condition).filter(Boolean))) as string[], [units])
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return units.filter(unit => {
      const searchable = [displayModel(unit), unit.ref, unit.storage, unit.colour, unit.condition].filter(Boolean).join(' ').toLowerCase()
      return (!needle || searchable.includes(needle)) && (condition === 'all' || unit.condition === condition)
    })
  }, [condition, query, units])

  if (failed) {
    return <div className="catalog-empty catalog-error"><p className="kicker">A quick pause</p><h2>We couldn’t load the live stock.</h2><p>Send us what you’re looking for on WhatsApp and we’ll check the current shelf.</p><a className="primary-button" href="https://wa.me/2348066025051?text=Hi%20Mustshine%2C%20please%20help%20me%20find%20a%20device.">Ask on WhatsApp <span aria-hidden="true">↗</span></a></div>
  }

  if (!units.length) {
    return <div className="catalog-empty"><p className="kicker">No units published yet</p><h2>The next exact device will appear here.</h2><p>We only show a phone after its photos, condition, battery and tests have been recorded. If you need something now, request it and we’ll check.</p><div className="empty-actions"><Link className="primary-button" href="/request">Request a gadget <span aria-hidden="true">↗</span></Link><a className="text-link" href="https://wa.me/2348066025051?text=Hi%20Mustshine%2C%20what%20devices%20do%20you%20have%20available%3F">Ask what is available <span aria-hidden="true">↗</span></a></div></div>
  }

  return <>
    <div className="catalog-tools">
      <label className="search-field"><span>Search live units</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="iPhone 12, 128GB, MS-…" /></label>
      <label className="filter-field"><span>Condition</span><select value={condition} onChange={event => setCondition(event.target.value)}><option value="all">All conditions</option>{conditions.map(value => <option key={value} value={value}>{label(value)}</option>)}</select></label>
    </div>
    <p className="catalog-count">Showing {filtered.length} of {units.length} live {units.length === 1 ? 'unit' : 'units'} <span>· Prices and availability can change; confirm on WhatsApp.</span></p>
    {filtered.length ? <div className="device-grid">{filtered.map(unit => <DeviceCard key={unit.id} unit={unit} />)}</div> : <div className="catalog-empty catalog-no-match"><p className="kicker">No exact match</p><h2>We don’t have that unit live right now.</h2><p>Tell us the model, storage and budget. We’ll check rather than guess.</p><Link className="primary-button" href="/request">Request it and we’ll check <span aria-hidden="true">↗</span></Link></div>}
  </>
}
