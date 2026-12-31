import Link from 'next/link'
import { generalWhatsappLink } from '../../lib/contact'
import { getVerifiedSocialProfiles } from '../../lib/site'

export default function SiteFooter() {
  const socialProfiles = getVerifiedSocialProfiles()
  return <footer className="site-footer">
    <div className="site-footer-main">
      <div className="site-footer-intro">
        <img className="site-footer-logo" src="/mustshine-logo.png" alt="Musthine Gadgets" width="656" height="176" loading="lazy" />
        <p>Gadget help, made clear.</p>
        <p className="site-footer-description">Phone and gadget sales, used-device checks and practical repair guidance from Computer Village, Ikeja, Lagos.</p>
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
        {socialProfiles.map(profile => (
          <a href={profile.url} target="_blank" rel="noopener noreferrer" key={profile.key}>
            Official {profile.label} ↗
          </a>
        ))}
      </div>
    </div>
    <div className="site-footer-bottom"><span>© {new Date().getFullYear()} Musthine Gadgets</span><span>Computer Village · Ikeja · Lagos</span></div>
  </footer>
}
