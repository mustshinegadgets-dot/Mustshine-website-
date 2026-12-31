import type { MetadataRoute } from 'next'
import { getAvailableUnits } from '../lib/catalog'
import { repairFlows } from '../lib/repair-content'

export const dynamic = 'force-dynamic'

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mustshine-website.vercel.app').replace(/\\/+$/, '')

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['/', '/devices', '/repairs', '/check-before-you-pay', '/request']
  const pageEntries: MetadataRoute.Sitemap = pages.map(path => ({ url: `${siteUrl}${path}`, changeFrequency: 'weekly', priority: path === '/' ? 1 : 0.7 }))
  const repairEntries: MetadataRoute.Sitemap = repairFlows.map(flow => ({ url: `${siteUrl}/repairs/${flow.slug}`, changeFrequency: 'monthly', priority: 0.55 }))
  const { units } = await getAvailableUnits()
  const unitEntries: MetadataRoute.Sitemap = units.map(unit => ({
    url: `${siteUrl}/devices/${unit.id}`,
    ...(unit.updated_at ? { lastModified: new Date(unit.updated_at) } : {}),
    changeFrequency: 'daily',
    priority: 0.65,
  }))
  return [...pageEntries, ...repairEntries, ...unitEntries]
}
