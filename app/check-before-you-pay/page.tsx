import Link from 'next/link'
import PhoneChecklist from './checklist'
import SiteHeader from '../components/site-header'
import SiteFooter from '../components/site-footer'
import { pageMetadata } from '../../lib/seo'
import JsonLd from '../components/json-ld'
import { getBreadcrumbJsonLd } from '../../lib/site'

export const metadata = pageMetadata('/check-before-you-pay', 'Used Phone Checks Before You Pay | Musthine Gadgets', 'Use an easy iPhone or Android phone inspection guide for the screen, buttons, cameras, charging, sound, body and everyday features before buying.')

export default function CheckPage() {
  const breadcrumbs = getBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Used phone inspection guide', path: '/check-before-you-pay' },
  ])
  return <main className="site-shell check-page">
    <JsonLd data={breadcrumbs} />
    <SiteHeader />
    <section className="check-intro"><Link className="back-link" href="/">← Back home</Link><p className="kicker">Used phone check / Buyer guide</p><h1>Check before <em>you pay.</em></h1><p className="hero-lede">Seven clear checks for a used iPhone or Android phone. Follow the picture with the device in front of you, then keep an honest note of what you found.</p></section>
    <section className="check-section" aria-labelledby="check-heading"><div className="section-heading"><div><p className="kicker">Seven practical checks</p><h2 id="check-heading">Start with the phone in front of you.</h2></div><p className="section-note">Record what looked okay, what raised a concern, and what you could not confirm.</p></div><PhoneChecklist /></section>
    <SiteFooter />
  </main>
}
