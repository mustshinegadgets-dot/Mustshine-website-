import type { MetadataRoute } from 'next'
import { getAvailableUnits } from '../lib/catalog'
import { repairFlows } from '../lib/repair-content'
import { absoluteUrl, getSiteUrl } from '../lib/site'

export const dynamic = 'force-dynamic'

const CORE_ROUTES: Array<{ path: string; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']; priority: number }> = [
  { path: '/', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/devices', changeFrequency: 'daily', priority: 0.9 },
  { path: '/repairs', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/check-before-you-pay', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/request', changeFrequency: 'monthly', priority: 0.65 },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl()
  if (!siteUrl) return []

  const coreEntries: MetadataRoute.Sitemap = CORE_ROUTES.map(route => ({
    url: absoluteUrl(route.path) ?? `${siteUrl}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  const repairEntries: MetadataRoute.Sitemap = repairFlows.map(flow => ({
    url: absoluteUrl(`/repairs/${flow.slug}`) ?? `${siteUrl}/repairs/${flow.slug}`,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  // Strictly published & available inventory only (never drafts, unpublished, sold, or archived)
  const { units, failed } = await getAvailableUnits()
  const unitEntries: MetadataRoute.Sitemap = failed
    ? []
    : units
        .filter(unit => unit.status === 'available')
        .map(unit => ({
          url: absoluteUrl(`/devices/${unit.id}`) ?? `${siteUrl}/devices/${unit.id}`,
          ...(unit.updated_at && !Number.isNaN(Date.parse(unit.updated_at))
            ? { lastModified: new Date(unit.updated_at) }
            : {}),
          changeFrequency: 'daily',
          priority: 0.65,
        }))

  return [...coreEntries, ...repairEntries, ...unitEntries]
}
