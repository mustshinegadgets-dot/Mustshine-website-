import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  displayModel,
  formatPrice,
  getAvailableUnit,
  getUnitConditionLabel,
  getUnitDefects,
  getUnitNetworkLabels,
  getUnitSimLabel,
  whatsappForUnit,
} from '../../../lib/catalog'
import { formatTestResults } from '../../../lib/inventory-options'
import SiteHeader from '../../components/site-header'
import SiteFooter from '../../components/site-footer'
import DeviceGallery from './device-gallery'
import { pageMetadata } from '../../../lib/seo'
import JsonLd from '../../components/json-ld'
import { getBreadcrumbJsonLd, getProductJsonLd, getSiteUrl } from '../../../lib/site'

export const dynamic = 'force-dynamic'

type DetailProps = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: DetailProps) {
  const { id } = await params
  const unit = await getAvailableUnit(id)
  if (!unit) return pageMetadata(`/devices/${id}`, 'Device Unavailable | Musthine Gadgets', 'This exact unit is no longer available. Browse current devices from Musthine Gadgets in Computer Village, Ikeja, Lagos.', { noIndex: true })
  const modelLabel = displayModel(unit)
  const heading = [modelLabel, unit.storage].filter(Boolean).join(' — ')
  const condition = getUnitConditionLabel(unit)
  const description = `${heading}${condition ? ` — ${condition}` : ''}. Check the exact unit details and enquire with Musthine Gadgets in Computer Village, Ikeja, Lagos.`
  const primaryImage = unit.media.find(media => media.is_primary) ?? unit.media[0]
  return pageMetadata(
    `/devices/${id}`,
    `${heading} | Musthine Gadgets`,
    description,
    primaryImage?.url ? { image: primaryImage.url, imageAlt: `${heading} — available at Musthine Gadgets` } : undefined,
  )
}

function titleCase(value: string | null) {
  if (!value) return 'Condition mark'
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export default async function DeviceDetailPage({ params }: DetailProps) {
  const { id } = await params
  const unit = await getAvailableUnit(id)
  if (!unit) notFound()

  const modelLabel = displayModel(unit)
  const heading = [modelLabel, unit.storage].filter(Boolean).join(' — ')
  const conditionLabel = getUnitConditionLabel(unit)
  const simLabel = getUnitSimLabel(unit)
  const networkLabels = getUnitNetworkLabels(unit)
  const defects = getUnitDefects(unit)
  const formattedTests = formatTestResults(unit.test_results)
  const whatsappHref = whatsappForUnit(unit)
  const siteUrl = getSiteUrl()
  const unitUrl = siteUrl ? `${siteUrl}/devices/${unit.id}` : `/devices/${unit.id}`
  const primaryImage = unit.media.find(media => media.is_primary) ?? unit.media[0]
  const productJsonLd = getProductJsonLd({
    name: heading,
    description: unit.description,
    brand: unit.model.brand,
    model: unit.model.name,
    color: unit.colour,
    storage: unit.storage,
    condition: conditionLabel,
    price: unit.price_naira,
    image: primaryImage?.url,
    available: unit.status === 'available',
    url: unitUrl,
  })
  const breadcrumbs = getBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Available devices', path: '/devices' },
    { name: heading, path: `/devices/${unit.id}` },
  ])

  // Extra attributes not already represented by SIM config, network status, or defects
  const simLower = simLabel?.toLowerCase() ?? ''
  const netLower = new Set(networkLabels.map(item => item.toLowerCase()))
  const defectLower = new Set(defects.map(item => item.toLowerCase()))
  const extraAttrs = unit.attributes.filter(attr => {
    const lower = attr.trim().toLowerCase()
    if (lower === simLower) return false
    if (lower === 'physical sim' && simLower === 'physical sim + esim') return false
    if (lower === 'esim' && simLower === 'physical sim + esim') return false
    if (netLower.has(lower)) return false
    if (defectLower.has(lower)) return false
    return true
  })

  return (
    <main className="site-shell catalog-page detail-page">
      <JsonLd data={breadcrumbs} />
      <JsonLd data={productJsonLd} />
      <SiteHeader actionHref={whatsappHref} actionLabel="Enquire on WhatsApp" />
      <div className="detail-back">
        <Link className="back-link" href="/devices">← All available devices</Link>
      </div>

      <section className="detail-heading">
        <div>
          <p className="kicker">Exact unit · {unit.ref}</p>
          <h1>{heading}</h1>
          <p className="detail-subtitle">
            {[conditionLabel, unit.colour, unit.variant].filter(Boolean).join(' · ') || 'Available exact unit'}
          </p>
        </div>
        <div className="detail-price">
          <span>{formatPrice(unit.price_naira)}</span>
          <small>Available · Confirm handover on WhatsApp</small>
        </div>
      </section>

      {defects.length > 0 && (
        <div className="detail-defect-banner" role="note" aria-label="Known defects and limitations">
          <strong>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 2.5 1.8 17h16.4L10 2.5Z" />
              <path d="M10 8v4M10 14.5h.01" />
            </svg>
            Known defects &amp; limitations
          </strong>
          <ul>
            {defects.map(item => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}

      <section className="detail-layout">
        <DeviceGallery media={unit.media} modelLabel={modelLabel} />

        <aside className="detail-side">
          <div className="detail-cta">
            <p className="kicker">Interested in this unit?</p>
            <h2>Enquire about {unit.ref}.</h2>
            <p>We’ll confirm it is still on the shelf and guide you on inspection and payment via WhatsApp.</p>
            <a className="primary-button" href={whatsappHref}>
              Enquire on WhatsApp <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="detail-facts">
            <h2>Device specification</h2>
            <dl>
              <div>
                <dt>Brand &amp; model</dt>
                <dd>{modelLabel}</dd>
              </div>
              {unit.storage && (
                <div>
                  <dt>Storage</dt>
                  <dd>{unit.storage}</dd>
                </div>
              )}
              {unit.ram && (
                <div>
                  <dt>RAM</dt>
                  <dd>{unit.ram}</dd>
                </div>
              )}
              {unit.colour && (
                <div>
                  <dt>Colour</dt>
                  <dd>{unit.colour}</dd>
                </div>
              )}
              {unit.variant && (
                <div>
                  <dt>Variant</dt>
                  <dd>{unit.variant}</dd>
                </div>
              )}
              <div>
                <dt>Condition</dt>
                <dd>{conditionLabel ?? 'Not recorded'}</dd>
              </div>
              <div>
                <dt>SIM configuration</dt>
                <dd>{simLabel ?? 'Not recorded'}</dd>
              </div>
              <div>
                <dt>Network status</dt>
                <dd>{networkLabels.length ? networkLabels.join(', ') : 'Not recorded'}</dd>
              </div>
              {extraAttrs.length > 0 && (
                <div>
                  <dt>Attributes</dt>
                  <dd>{extraAttrs.join(', ')}</dd>
                </div>
              )}
              <div>
                <dt>Battery health</dt>
                <dd>{unit.battery_health ?? 'Not recorded'}</dd>
              </div>
              <div>
                <dt>Parts history</dt>
                <dd>{unit.parts_history?.trim() || 'Not recorded'}</dd>
              </div>
              <div>
                <dt>Test results</dt>
                <dd>{formattedTests.length ? formattedTests.join(' · ') : 'Not recorded'}</dd>
              </div>
              <div>
                <dt>Checked</dt>
                <dd>{unit.checked_at ? `${unit.checked_at} · Recorded by Musthine` : 'Not recorded'}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </section>

      {unit.description && (
        <section className="detail-description">
          <p className="kicker">Unit summary</p>
          <p>{unit.description}</p>
        </section>
      )}

      <section className="marks-section">
        <div className="section-heading">
          <div>
            <p className="kicker">Look closely</p>
            <h2>Condition marks</h2>
          </div>
          <p className="section-note">We show the honest details so you can decide with your eyes open.</p>
        </div>
        {unit.marks.length ? (
          <div className="marks-grid">
            {unit.marks.map(mark => (
              <article className="mark-card" key={mark.id}>
                <span className="mark-severity">
                  {mark.severity === 3 ? 'Heavy' : mark.severity === 2 ? 'Noticeable' : 'Light'}
                </span>
                <h3>{titleCase(mark.kind)}</h3>
                <p>{mark.note || 'Visible on the photograph.'}</p>
              </article>
            ))}
          </div>
        ) : (
          <div className="no-marks">
            <strong>No separate cosmetic marks pinned.</strong>
            <span>We still recommend inspecting the photographs and confirming details before paying.</span>
          </div>
        )}
      </section>

      <SiteFooter />
    </main>
  )
}
