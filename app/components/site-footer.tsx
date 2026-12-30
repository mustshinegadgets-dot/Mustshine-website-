import Link from 'next/link'
import { generalWhatsappLink } from '../../lib/contact'

export default function SiteFooter() {
  return <footer className="site-footer">
    <div className="site-footer-main">
      <div className="site-footer-intro">
        <img className="site-footer-logo" src="/mustshine-logo.png" alt="Mustshine Gadgets" width="656" height="176" loading="lazy" />
        <p>Gadget help, made clear.</p>
      </div>
      <div className="site-footer-column">
        <span className="site-footer-label">Find your way</span>
        <Link href="/devices">Available devices</Link>
        <Link href="/repairs">Repair guidance</Link>
        <Link href="/check-before-you-pay">Used phone check</Link>
        <Link href="/request">Request a gadget</Link>
      </div>
      <div className="site-footer-column">
        <span className="site-footer-label">Visit or message</span>
        <a href="https://maps.google.com/?q=No+7+Otigba+Street%2C+Computer+Village%2C+Ikeja%2C+Lagos">No 7 Otigba Street<br />Computer Village, Ikeja, Lagos ↗</a>
        <a href="mailto:mustshinegadgets@gmail.com">mustshinegadgets@gmail.com</a>
        <a href={generalWhatsappLink}>WhatsApp Musthine ↗</a>
      </div>
    </div>
    <div className="site-footer-bottom"><span>© 2026 Musthine Gadgets</span><span>Computer Village · Ikeja · Lagos</span></div>
  </footer>
}
