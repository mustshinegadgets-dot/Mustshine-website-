import Link from 'next/link'
import CatalogBrowser from './catalog-browser'
import { getAvailableUnits } from '../../lib/catalog'
import SiteHeader from '../components/site-header'
import SiteFooter from '../components/site-footer'
import { pageMetadata } from '../../lib/seo'
import JsonLd from '../components/json-ld'
import { getBreadcrumbJsonLd } from '../../lib/site'

export const dynamic = 'force-dynamic'
export const metadata = pageMetadata('/devices', 'Phones, Laptops and Gadgets in Ikeja | Musthine Gadgets', 'Browse available exact units from Musthine Gadgets in Computer Village, Ikeja. Check real photos, device condition, recorded details and current prices.')

export default async function DevicesPage() {
  const { units, failed, errorMessage } = await getAvailableUnits()
  const breadcrumbs = getBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Available devices', path: '/devices' },
  ])
  return <main className="site-shell catalog-page">
    <JsonLd data={breadcrumbs} />
    <SiteHeader />
    <section className="catalog-intro"><div><Link className="back-link" href="/">← Back home</Link><p className="kicker">Exact units / Verified inventory</p><h1>See the <em>actual</em> device.</h1><p className="hero-lede">Real photos, clear condition grades, SIM and network status, known defects, and transparent naira pricing.</p></div><aside className="catalog-proof"><span>01</span><p>Every live listing is a verified available unit with a Musthine reference.</p></aside></section>
    <section className="catalog-section" aria-labelledby="catalog-heading"><div className="section-heading"><div><p className="kicker">Current shelf</p><h2 id="catalog-heading">Available devices</h2></div><p className="section-note">Search and filter live inventory. Drafts and sold units never appear here.</p></div><CatalogBrowser units={units} failed={failed} errorMessage={errorMessage} /></section>
    <SiteFooter />
  </main>
}
