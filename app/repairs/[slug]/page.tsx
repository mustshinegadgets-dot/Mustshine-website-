import Link from 'next/link'
import { notFound } from 'next/navigation'
import RepairFlowView from '../repair-flow'
import { getRepairFlow } from '../../../lib/repair-content'
import SiteHeader from '../../components/site-header'
import SiteFooter from '../../components/site-footer'
import { pageMetadata } from '../../../lib/seo'
import JsonLd from '../../components/json-ld'
import { getBreadcrumbJsonLd, getServiceJsonLd } from '../../../lib/site'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const flow = getRepairFlow(slug)
  if (!flow) return pageMetadata('/repairs', 'Repair Guidance | Musthine Gadgets', 'Clear guidance for common device problems from Musthine Gadgets in Ikeja, Lagos.')
  return pageMetadata(`/repairs/${slug}`, `${flow.title} Repair Guidance in Ikeja | Musthine Gadgets`, `${flow.intro} Get clear next steps from Musthine Gadgets in Computer Village, Ikeja, Lagos.`)
}

export const dynamic = 'force-static'

export default async function RepairDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const flow = getRepairFlow(slug)
  if (!flow) notFound()
  const breadcrumbs = getBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Repair guidance', path: '/repairs' },
    { name: `${flow.title} repair guidance`, path: `/repairs/${slug}` },
  ])
  const service = getServiceJsonLd({
    name: `${flow.title} repair guidance`,
    description: flow.intro,
    path: `/repairs/${slug}`,
  })
  return <main className="site-shell repair-detail-page">
    <JsonLd data={breadcrumbs} />
    <JsonLd data={service} />
    <SiteHeader />
    <section className="repair-detail-intro"><Link className="back-link" href="/repairs">← All repair problems</Link><p className="kicker">Repair guidance / {flow.title}</p><h1>{flow.title} <em>problem?</em></h1><p className="hero-lede">{flow.intro}</p></section>
    <RepairFlowView flow={flow} />
    <SiteFooter />
  </main>
}
