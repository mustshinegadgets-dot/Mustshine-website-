import Link from 'next/link'
import { notFound } from 'next/navigation'
import RepairFlowView from '../repair-flow'
import { getRepairFlow } from '../../../lib/repair-content'
import SiteHeader from '../../components/site-header'
import SiteFooter from '../../components/site-footer'
import { pageMetadata } from '../../../lib/seo'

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
  return <main className="site-shell repair-detail-page">
    <SiteHeader />
    <section className="repair-detail-intro"><Link className="back-link" href="/repairs">← All repair problems</Link><p className="kicker"><span className="kicker-dot" /> Repair guidance</p><h1>{flow.title} <em>problem?</em></h1><p className="hero-lede">{flow.intro}</p></section>
    <RepairFlowView flow={flow} />
    <SiteFooter />
  </main>
}
