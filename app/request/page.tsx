import Link from 'next/link'
import SiteFooter from '../components/site-footer'
import SiteHeader from '../components/site-header'
import RequestForm from './request-form'
import { pageMetadata } from '../../lib/seo'
import JsonLd from '../components/json-ld'
import { getBreadcrumbJsonLd } from '../../lib/site'

export const metadata = pageMetadata('/request', 'Request a Gadget in Ikeja | Musthine Gadgets', 'Tell Musthine Gadgets what device you are looking for and your budget. We will check what may be available.')

export default function RequestPage() {
  const breadcrumbs = getBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Request a gadget', path: '/request' },
  ])
  return <main className="site-shell request-page">
    <JsonLd data={breadcrumbs} />
    <SiteHeader />
    <section className="request-intro">
      <Link className="back-link" href="/">← Back home</Link>
      <p className="home-kicker">Not listed on the shelf?</p>
      <h1>Request a <em>gadget.</em></h1>
      <p>Tell us what you have in mind. We’ll check what may be available and get back to you on WhatsApp.</p>
    </section>
    <RequestForm />
    <SiteFooter />
  </main>
}
