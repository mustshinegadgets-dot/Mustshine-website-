import Link from 'next/link'
import { repairFlows } from '../../lib/repair-content'

const whatsappHref = 'https://wa.me/2348066025051?text=Hi%20Mustshine%2C%20I%20need%20help%20with%20a%20device%20repair.'

export default function RepairsPage() {
  return <main className="site-shell repairs-page">
    <header className="topbar"><Link className="brand" href="/" aria-label="Mustshine Gadgets home"><img src="/mustshine-logo.png" alt="Mustshine Gadgets" /></Link><nav className="topnav" aria-label="Main navigation"><Link href="/devices">Devices</Link><Link href="/repairs">Repairs</Link><a className="nav-action" href={whatsappHref}>WhatsApp us <span aria-hidden="true">↗</span></a></nav></header>
    <section className="repair-intro"><Link className="back-link" href="/">← Back home</Link><p className="kicker"><span className="kicker-dot" /> Start with the symptom</p><h1>What is your device <em>doing?</em></h1><p className="hero-lede">Choose what you noticed. We’ll show likely causes, safe things to try, and when to bring it in—without pretending to diagnose from a screen.</p></section>
    <section className="repair-list" aria-labelledby="repair-heading"><div className="section-heading"><div><p className="kicker">Seven common problems</p><h2 id="repair-heading">Find the closest match.</h2></div><p className="section-note">Every flow asks about water or falls before giving home tips.</p></div><div className="repair-cards">{repairFlows.map((flow, index) => <Link className="repair-card" href={`/repairs/${flow.slug}`} key={flow.slug}><span className="repair-number">0{index + 1}</span><span><strong>{flow.title}</strong><span>{flow.short}</span></span><span className="choice-arrow" aria-hidden="true">↗</span></Link>)}</div></section>
    <section className="repair-safety"><div><p className="kicker">Safety first</p><h2>Water, a fall, or swelling changes the next step.</h2></div><p>If the phone has touched water, fallen badly, become unusually hot, or started swelling, stop experimenting and contact Mustshine.</p><a className="primary-button" href={whatsappHref}>Talk to Mustshine <span aria-hidden="true">↗</span></a></section>
    <footer className="footer"><div><p className="footer-name">Mustshine Gadgets</p><p className="footer-muted">No 7 Otigba Street, Computer Village, Ikeja, Lagos</p></div><div className="footer-links"><a href="mailto:mustshinegadgets@gmail.com">mustshinegadgets@gmail.com</a><Link href="/admin">Staff login</Link></div></footer>
  </main>
}
