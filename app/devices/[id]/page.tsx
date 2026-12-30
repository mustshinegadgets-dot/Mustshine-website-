import Link from 'next/link'
import { notFound } from 'next/navigation'
import { displayModel, formatPrice, getAvailableUnit, whatsappForUnit } from '../../../lib/catalog'
import SiteHeader from '../../components/site-header'
import SiteFooter from '../../components/site-footer'
import { pageMetadata } from '../../../lib/seo'

export const dynamic = 'force-dynamic'

type DetailProps = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: DetailProps) {
  const { id } = await params
  return pageMetadata(`/devices/${id}`, 'Exact Device Listing | Musthine Gadgets', 'See exact device photos, recorded condition and details from Musthine Gadgets in Computer Village, Ikeja, Lagos.')
}

function listValue(value: string | null) {
  return value?.trim() || 'Not recorded'
}

function titleCase(value: string | null) {
  if (!value) return 'Condition note'
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export default async function DeviceDetailPage({ params }: DetailProps) {
  const { id } = await params
  const unit = await getAvailableUnit(id)
  if (!unit) notFound()

  const primaryPhoto = unit.media.find(item => item.view === 'front') ?? unit.media[0]
  const otherPhotos = unit.media.filter(item => item.id !== primaryPhoto?.id)
  const marksByMedia = new Map<string, typeof unit.marks>()
  unit.marks.forEach(mark => {
    if (!mark.media_id) return
    marksByMedia.set(mark.media_id, [...(marksByMedia.get(mark.media_id) ?? []), mark])
  })
  const whatsappHref = whatsappForUnit(unit)

  return <main className="site-shell catalog-page detail-page">
    <SiteHeader actionHref={whatsappHref} actionLabel="Ask about this one" />
    <div className="detail-back"><Link className="back-link" href="/devices">← All available devices</Link></div>
    <section className="detail-heading"><div><p className="kicker">Exact unit · {unit.ref}</p><h1>{displayModel(unit)}</h1><p className="detail-subtitle">{unit.condition ? titleCase(unit.condition) : 'Condition recorded'}{unit.storage ? ` · ${unit.storage}` : ''}{unit.colour ? ` · ${unit.colour}` : ''}</p></div><div className="detail-price"><span>{formatPrice(unit.price_naira)}</span><small>Confirm today’s availability on WhatsApp</small></div></section>
    <section className="detail-layout">
      <div className="detail-gallery"><div className="detail-main-photo">{primaryPhoto?.url ? <img src={primaryPhoto.url} alt={`${displayModel(unit)} ${primaryPhoto.view ?? 'front'} view`} /> : <span>Photo coming soon</span>}</div>{otherPhotos.length > 0 && <div className="detail-thumbs">{otherPhotos.map(photo => photo.url ? <img key={photo.id} src={photo.url} srcSet={photo.url} alt={`${displayModel(unit)} ${photo.view ?? 'detail'} view`} /> : null)}</div>}<p className="gallery-note">Swipe or zoom on the real photos. Any visible mark is called out below.</p></div>
      <aside className="detail-side"><div className="detail-cta"><p className="kicker">Want this exact one?</p><h2>Ask about {unit.ref}.</h2><p>We’ll confirm it is still available and continue with you on WhatsApp.</p><a className="primary-button" href={whatsappHref}>Ask about this one <span aria-hidden="true">↗</span></a></div><div className="detail-facts"><h2>What we recorded</h2><dl><div><dt>Battery health</dt><dd>{listValue(unit.battery_health)}</dd></div><div><dt>Parts history</dt><dd>{listValue(unit.parts_history)}</dd></div><div><dt>Test results</dt><dd>{listValue(unit.test_results)}</dd></div><div><dt>Checked</dt><dd>{unit.checked_at ? `${unit.checked_at} · Recorded by Musthine` : 'Not recorded'}</dd></div></dl></div></aside>
    </section>
    <section className="marks-section"><div className="section-heading"><div><p className="kicker">Look closely</p><h2>Condition marks</h2></div><p className="section-note">We show the honest details so you can decide with your eyes open.</p></div>{unit.marks.length ? <div className="marks-grid">{unit.marks.map(mark => <article className="mark-card" key={mark.id}><span className="mark-severity">{mark.severity === 3 ? 'Heavy' : mark.severity === 2 ? 'Noticeable' : 'Light'}</span><h3>{titleCase(mark.kind)}</h3><p>{mark.note || 'Visible on the photo.'}</p></article>)}</div> : <div className="no-marks"><strong>No condition marks recorded.</strong><span>We still recommend asking for the latest photos before paying.</span></div>}</section>
    <SiteFooter />
  </main>
}
