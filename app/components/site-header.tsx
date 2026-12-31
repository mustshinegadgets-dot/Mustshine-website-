'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { generalWhatsappLink } from '../../lib/contact'
import { getVerifiedSocialProfiles } from '../../lib/site'

type SiteHeaderProps = {
  actionHref?: string
  actionLabel?: string
}

export default function SiteHeader({ actionHref = generalWhatsappLink, actionLabel = 'WhatsApp us' }: SiteHeaderProps) {
  const pathname = usePathname()
  const socialProfiles = getVerifiedSocialProfiles()
  const current = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
  const linkClass = (href: string) => current(href) ? 'site-nav-link is-current' : 'site-nav-link'

  return <header className="topbar site-topbar">
    <Link className="site-brand" href="/" aria-label="Musthine Gadgets home">
      <img src="/mustshine-logo.png" alt="Mustshine Gadgets" width="656" height="176" />
    </Link>
    <nav className="topnav site-nav" aria-label="Main navigation">
      <Link className={linkClass('/devices')} href="/devices" aria-current={current('/devices') ? 'page' : undefined}><NavIcon name="devices" /><span>Devices</span></Link>
      <Link className={linkClass('/repairs')} href="/repairs" aria-current={current('/repairs') ? 'page' : undefined}><NavIcon name="repairs" /><span>Repairs</span></Link>
      <Link className={linkClass('/check-before-you-pay')} href="/check-before-you-pay" aria-current={current('/check-before-you-pay') ? 'page' : undefined}><NavIcon name="check" /><span>Used phone check</span></Link>
      <Link className={linkClass('/request')} href="/request" aria-current={current('/request') ? 'page' : undefined}><NavIcon name="request" /><span>Request</span></Link>
      <a className="nav-action" href={actionHref}>{actionLabel} <span aria-hidden="true">↗</span></a>
    </nav>
    <details className="site-menu">
      <summary aria-label="Open site navigation"><span /><span /><span /></summary>
      <nav className="site-menu-panel" aria-label="Mobile navigation">
        <Link className={linkClass('/devices')} href="/devices" aria-current={current('/devices') ? 'page' : undefined}><NavIcon name="devices" /><span>Explore devices</span><b aria-hidden="true">↗</b></Link>
        <Link className={linkClass('/repairs')} href="/repairs" aria-current={current('/repairs') ? 'page' : undefined}><NavIcon name="repairs" /><span>Repair guidance</span><b aria-hidden="true">↗</b></Link>
        <Link className={linkClass('/check-before-you-pay')} href="/check-before-you-pay" aria-current={current('/check-before-you-pay') ? 'page' : undefined}><NavIcon name="check" /><span>Check before you pay</span><b aria-hidden="true">↗</b></Link>
        <Link className={linkClass('/request')} href="/request" aria-current={current('/request') ? 'page' : undefined}><NavIcon name="request" /><span>Request a gadget</span><b aria-hidden="true">↗</b></Link>
        <a href={actionHref}>{actionLabel} <span aria-hidden="true">↗</span></a>
        {socialProfiles.map(profile => (
          <a href={profile.url} target="_blank" rel="noopener noreferrer" key={profile.key}>Official {profile.label} <span aria-hidden="true">↗</span></a>
        ))}
      </nav>
    </details>
  </header>
}

function NavIcon({ name }: { name: 'devices' | 'repairs' | 'check' | 'request' }) {
  if (name === 'devices') return <span className="site-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="6.5" y="2.8" width="11" height="18.4" rx="2.2" /><path d="M10 5.6h4M10.8 18.4h2.4" /></svg></span>
  if (name === 'repairs') return <span className="site-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14.5 5.1a5.2 5.2 0 0 0 4.4 7.4l-7.8 7.8a2.5 2.5 0 0 1-3.6-3.6l7.8-7.8a5.2 5.2 0 0 0 7.4-4.4l-3.1 3.1-3.4-.9-.9-3.4Z" transform="translate(-2 -1) scale(.92)" /></svg></span>
  if (name === 'check') return <span className="site-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4.5" y="3.5" width="15" height="17" rx="2" /><path d="m8 9 1.6 1.6L13 7.2M8 15h8" /></svg></span>
  return <span className="site-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" /><circle cx="12" cy="12" r="9" /></svg></span>
}
