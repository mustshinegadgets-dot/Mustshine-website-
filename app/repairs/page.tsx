import Link from 'next/link'
import { repairFlows } from '../../lib/repair-content'
import SiteHeader from '../components/site-header'
import SiteFooter from '../components/site-footer'
import { whatsappLink } from '../../lib/contact'
import { pageMetadata } from '../../lib/seo'
import JsonLd from '../components/json-ld'
import { getBreadcrumbJsonLd } from '../../lib/site'

const whatsappHref = whatsappLink('Hi Musthine, I need help with a device repair.')
export const metadata = pageMetadata('/repairs', 'Phone Repair Guidance in Ikeja | Musthine Gadgets', 'Get clear guidance for common phone problems from Musthine Gadgets in Computer Village, Ikeja. Ask about a phone or laptop repair on WhatsApp.')

export default function RepairsPage() {
  const breadcrumbs = getBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Repair guidance', path: '/repairs' },
  ])
  return <main className="site-shell repairs-page">
    <JsonLd data={breadcrumbs} />
    <SiteHeader />
    <section className="repair-intro"><Link className="back-link" href="/">← Back home</Link><p className="kicker">Repair guidance / Start with the symptom</p><h1>What is your device <em>doing?</em></h1><p className="hero-lede">Choose what you noticed. We’ll show likely causes, safe things to try, and when to bring it in—without pretending to diagnose from a screen.</p></section>
    <section className="repair-list" aria-labelledby="repair-heading"><div className="section-heading"><div><p className="kicker">Seven common problems</p><h2 id="repair-heading">Find the closest match.</h2></div><p className="section-note">Every flow asks about water or falls before giving home tips.</p></div><div className="repair-cards">{repairFlows.map((flow, index) => <Link className="repair-card" href={`/repairs/${flow.slug}`} key={flow.slug}><span className="repair-number">0{index + 1}</span><span><strong>{flow.title}</strong><span>{flow.short}</span></span><span className="choice-arrow" aria-hidden="true">↗</span></Link>)}</div></section>
    <section className="repair-safety"><div><p className="kicker">Safety first</p><h2>Water, a fall, or swelling changes the next step.</h2></div><p>If the phone has touched water, fallen badly, become unusually hot, or started swelling, stop experimenting and contact Musthine.</p><a className="primary-button" href={whatsappHref}>Talk to Musthine <span aria-hidden="true">↗</span></a></section>
    <SiteFooter />
  </main>
}
