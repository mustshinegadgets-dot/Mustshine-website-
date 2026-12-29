import Link from 'next/link'
import PhoneChecklist from './checklist'

export default function CheckPage() {
  return <main className="site-shell check-page">
    <header className="topbar"><Link className="brand" href="/" aria-label="Mustshine Gadgets home"><img src="/mustshine-logo.png" alt="Mustshine Gadgets" /></Link><nav className="topnav" aria-label="Main navigation"><Link href="/devices">Devices</Link><Link href="/repairs">Repairs</Link><a className="nav-action" href="https://wa.me/2348066025051?text=Hi%20Mustshine%2C%20I%20want%20help%20checking%20a%20used%20phone.">WhatsApp us <span aria-hidden="true">↗</span></a></nav></header>
    <section className="check-intro"><Link className="back-link" href="/">← Back home</Link><p className="kicker"><span className="kicker-dot" /> Used phone check</p><h1>Check before <em>you pay.</em></h1><p className="hero-lede">Five quick checks for a used iPhone from any seller. Take your time, answer honestly, and do not let anyone rush the handover.</p></section>
    <section className="check-section" aria-labelledby="check-heading"><div className="section-heading"><div><p className="kicker">Your decision trail</p><h2 id="check-heading">Start with the phone in front of you.</h2></div><p className="section-note">Pass, concern or unclear. The result changes with your answers.</p></div><PhoneChecklist /></section>
    <footer className="footer"><div><p className="footer-name">Mustshine Gadgets</p><p className="footer-muted">No 7 Otigba Street, Computer Village, Ikeja, Lagos</p></div><div className="footer-links"><a href="mailto:mustshinegadgets@gmail.com">mustshinegadgets@gmail.com</a><Link href="/admin">Staff login</Link></div></footer>
  </main>
}
