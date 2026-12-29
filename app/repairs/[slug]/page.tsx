import Link from 'next/link'
import { notFound } from 'next/navigation'
import RepairFlowView from '../repair-flow'
import { getRepairFlow } from '../../../lib/repair-content'

export const dynamic = 'force-static'

export default async function RepairDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const flow = getRepairFlow(slug)
  if (!flow) notFound()
  return <main className="site-shell repair-detail-page">
    <header className="topbar"><Link className="brand" href="/" aria-label="Mustshine Gadgets home"><img src="/mustshine-logo.png" alt="Mustshine Gadgets" /></Link><nav className="topnav" aria-label="Main navigation"><Link href="/devices">Devices</Link><Link href="/repairs">Repairs</Link><Link className="nav-action" href="https://wa.me/2348066025051">WhatsApp us <span aria-hidden="true">↗</span></Link></nav></header>
    <section className="repair-detail-intro"><Link className="back-link" href="/repairs">← All repair problems</Link><p className="kicker"><span className="kicker-dot" /> Repair guidance</p><h1>{flow.title} <em>problem?</em></h1><p className="hero-lede">{flow.intro}</p></section>
    <RepairFlowView flow={flow} />
    <footer className="footer"><div><p className="footer-name">Mustshine Gadgets</p><p className="footer-muted">No 7 Otigba Street, Computer Village, Ikeja, Lagos</p></div><div className="footer-links"><a href="mailto:mustshinegadgets@gmail.com">mustshinegadgets@gmail.com</a><Link href="/admin">Staff login</Link></div></footer>
  </main>
}
