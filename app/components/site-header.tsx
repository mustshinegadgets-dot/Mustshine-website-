import Link from 'next/link'
import { generalWhatsappLink } from '../../lib/contact'

type SiteHeaderProps = {
  actionHref?: string
  actionLabel?: string
}

export default function SiteHeader({ actionHref = generalWhatsappLink, actionLabel = 'WhatsApp us' }: SiteHeaderProps) {
  return <header className="topbar site-topbar">
    <Link className="site-brand" href="/" aria-label="Musthine Gadgets home">
      <img src="/mustshine-logo.png" alt="Mustshine Gadgets" width="656" height="176" />
    </Link>
    <nav className="topnav site-nav" aria-label="Main navigation">
      <Link href="/devices">Devices</Link>
      <Link href="/repairs">Repairs</Link>
      <Link href="/check-before-you-pay">Used phone check</Link>
      <a className="nav-action" href={actionHref}>{actionLabel} <span aria-hidden="true">↗</span></a>
    </nav>
    <details className="site-menu">
      <summary aria-label="Open site navigation"><span /><span /><span /></summary>
      <nav className="site-menu-panel" aria-label="Mobile navigation">
        <Link href="/devices">Explore devices</Link>
        <Link href="/repairs">Repair guidance</Link>
        <Link href="/check-before-you-pay">Check before you pay</Link>
        <Link href="/request">Request a gadget</Link>
        <a href={actionHref}>{actionLabel} <span aria-hidden="true">↗</span></a>
      </nav>
    </details>
  </header>
}
