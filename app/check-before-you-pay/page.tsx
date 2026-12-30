import Link from 'next/link'
import PhoneChecklist from './checklist'
import SiteHeader from '../components/site-header'
import SiteFooter from '../components/site-footer'
import { pageMetadata } from '../../lib/seo'

export const metadata = pageMetadata('/check-before-you-pay', 'Used iPhone Checks Before You Pay | Musthine Gadgets', 'Use a step-by-step checklist for battery health, Face ID, display, parts history, Activation Lock and a test call before buying a used iPhone.')

export default function CheckPage() {
  return <main className="site-shell check-page">
    <SiteHeader />
    <section className="check-intro"><Link className="back-link" href="/">← Back home</Link><p className="kicker"><span className="kicker-dot" /> Used phone check</p><h1>Check before <em>you pay.</em></h1><p className="hero-lede">Five quick checks for a used iPhone from any seller. Take your time, answer honestly, and do not let anyone rush the handover.</p></section>
    <section className="check-section" aria-labelledby="check-heading"><div className="section-heading"><div><p className="kicker">Your decision trail</p><h2 id="check-heading">Start with the phone in front of you.</h2></div><p className="section-note">Pass, concern or unclear. The result changes with your answers.</p></div><PhoneChecklist /></section>
    <SiteFooter />
  </main>
}
