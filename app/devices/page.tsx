import Link from 'next/link'
import CatalogBrowser from './catalog-browser'
import { getAvailableUnits } from '../../lib/catalog'

export const dynamic = 'force-dynamic'

const whatsappHref = 'https://wa.me/2348066025051?text=Hello%20Mustshine%20Gadgets%2C%20I%20need%20help%20with%20a%20device.'

export default async function DevicesPage() {
  const { units, failed } = await getAvailableUnits()
  return <main className="site-shell catalog-page">
    <header className="topbar">
      <Link className="brand" href="/" aria-label="Mustshine Gadgets home"><img src="/mustshine-logo.png" alt="Mustshine Gadgets" /></Link>
      <nav className="topnav" aria-label="Main navigation"><Link href="/devices">Devices</Link><Link href="/repairs">Repairs</Link><Link className="nav-action" href={whatsappHref}>WhatsApp us <span aria-hidden="true">↗</span></Link></nav>
    </header>
    <section className="catalog-intro"><div><Link className="back-link" href="/">← Back home</Link><p className="kicker"><span className="kicker-dot" /> Exact units, not catalogue pictures</p><h1>See the <em>actual</em> device.</h1><p className="hero-lede">Real photos, visible marks, battery health and test results. Pick the exact unit you want to ask about.</p></div><aside className="catalog-proof"><span>01</span><p>Every live listing is an exact unit with a Mustshine reference.</p></aside></section>
    <section className="catalog-section" aria-labelledby="catalog-heading"><div className="section-heading"><div><p className="kicker">Current shelf</p><h2 id="catalog-heading">Available devices</h2></div><p className="section-note">Stock is updated by the Mustshine team. A sold unit is removed from this view.</p></div><CatalogBrowser units={units} failed={failed} /></section>
    <footer className="footer"><div><p className="footer-name">Mustshine Gadgets</p><p className="footer-muted">No 7 Otigba Street, Computer Village, Ikeja, Lagos</p></div><div className="footer-links"><a href="mailto:mustshinegadgets@gmail.com">mustshinegadgets@gmail.com</a><Link href="/admin">Staff login</Link></div></footer>
  </main>
}
