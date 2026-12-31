export const SITE_NAME = 'Musthine Gadgets'
export const SITE_LEGAL_NAME = 'MUSTHINE GADGETS'
export const SITE_TAGLINE = 'Gadget help, made clear.'
export const SITE_DESCRIPTION =
  'Browse verified phones and gadgets, check a used iPhone or Android before paying, and get practical repair guidance from Musthine Gadgets in Computer Village, Ikeja, Lagos, Nigeria.'

export const SITE_EMAIL = 'mustshinegadgets@gmail.com'
export const SITE_PHONE_E164 = '+2348066025051'
export const SITE_LOCALE = 'en_NG'
export const SITE_OG_IMAGE = '/og-mustshine.png'
export const SITE_PRODUCTION_URL = 'https://mustshine-website.vercel.app'

const officialSocialProfiles: SocialProfile[] = [
  { key: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@mustshine.gadgets' },
  { key: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/mustshine.gadgets/' },
]

/**
 * Location listed in the existing footer & homepage. Owner should verify
 * exact street numbering, opening hours, and GPS coordinates before adding
 * geo or openingHoursSpecification structured data.
 */
export const SITE_ADDRESS = {
  streetAddress: 'No 7 Otigba Street, Computer Village',
  addressLocality: 'Ikeja',
  addressRegion: 'Lagos State',
  addressCountry: 'NG',
  formatted: 'No 7 Otigba Street, Computer Village, Ikeja, Lagos, Nigeria',
  mapsUrl: 'https://maps.google.com/?q=No+7+Otigba+Street%2C+Computer+Village%2C+Ikeja%2C+Lagos',
} as const

function cleanHttpUrl(value: string | undefined): string | null {
  const trimmed = value?.trim()
  if (!trimmed) return null
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null
    return parsed.toString().replace(/\/+$/, '')
  } catch {
    return null
  }
}

/**
 * The owner-confirmed production origin is the fallback. Other Vercel
 * deployment URLs are rejected so preview deployments cannot become canonical.
 */
export function getSiteUrl(): string | null {
  const url = cleanHttpUrl(process.env.NEXT_PUBLIC_SITE_URL) ?? SITE_PRODUCTION_URL
  try {
    const hostname = new URL(url).hostname.toLowerCase()
    if (hostname.endsWith('.vercel.app') && url !== SITE_PRODUCTION_URL) return SITE_PRODUCTION_URL
    return url
  } catch {
    return SITE_PRODUCTION_URL
  }
}

export function absoluteUrl(path: string): string | null {
  const siteUrl = getSiteUrl()
  if (!siteUrl) return null
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  if (normalizedPath === '/') return siteUrl
  return new URL(normalizedPath.replace(/\/+$/, ''), `${siteUrl}/`).toString()
}

/**
 * Official profiles confirmed in the repository's owner-authored changes.
 */
export type SocialProfile = {
  key: 'tiktok' | 'instagram'
  label: string
  url: string
}

export function getVerifiedSocialProfiles(): SocialProfile[] {
  return officialSocialProfiles
}

export function getOrganizationJsonLd() {
  const siteUrl = getSiteUrl()
  const sameAs = getVerifiedSocialProfiles().map(profile => profile.url)

  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ElectronicsStore'],
    ...(siteUrl ? { '@id': `${siteUrl}#organization`, url: siteUrl } : {}),
    name: SITE_NAME,
    legalName: SITE_LEGAL_NAME,
    slogan: SITE_TAGLINE,
    description: SITE_DESCRIPTION,
    email: SITE_EMAIL,
    telephone: SITE_PHONE_E164,
    ...(siteUrl
      ? {
          logo: `${siteUrl}/mustshine-logo.png`,
          image: `${siteUrl}${SITE_OG_IMAGE}`,
        }
      : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE_ADDRESS.streetAddress,
      addressLocality: SITE_ADDRESS.addressLocality,
      addressRegion: SITE_ADDRESS.addressRegion,
      addressCountry: SITE_ADDRESS.addressCountry,
    },
    areaServed: [
      { '@type': 'City', name: 'Ikeja' },
      { '@type': 'State', name: 'Lagos State' },
      { '@type': 'City', name: 'Ibadan' },
      { '@type': 'Country', name: 'Nigeria' },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: SITE_PHONE_E164,
      email: SITE_EMAIL,
      contactType: 'customer service',
      areaServed: 'NG',
      availableLanguage: ['en'],
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  }
}

export function getWebSiteJsonLd() {
  const siteUrl = getSiteUrl()
  if (!siteUrl) return null

  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}#website`,
    url: siteUrl,
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    inLanguage: 'en-NG',
    publisher: { '@id': `${siteUrl}#organization` },
  }
}

export function getBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  const siteUrl = getSiteUrl()
  if (!siteUrl || items.length === 0) return null

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path) ?? siteUrl,
    })),
  }
}

export type ProductJsonLdInput = {
  name: string
  description?: string | null
  sku?: string | null
  brand?: string | null
  model?: string | null
  color?: string | null
  storage?: string | null
  condition?: string | null
  price?: number | null
  image?: string | null
  available: boolean
  url: string
}

export function getProductJsonLd(input: ProductJsonLdInput) {
  const siteUrl = getSiteUrl()
  if (!siteUrl) return null

  const offer: Record<string, unknown> = {
    '@type': 'Offer',
    url: input.url,
    priceCurrency: 'NGN',
    availability: input.available
      ? 'https://schema.org/InStock'
      : 'https://schema.org/OutOfStock',
    seller: { '@id': `${siteUrl}#organization` },
  }
  if (input.price && input.price > 0) offer.price = input.price

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: input.name,
    ...(input.description ? { description: input.description } : {}),
    ...(input.brand ? { brand: { '@type': 'Brand', name: input.brand } } : {}),
    ...(input.model ? { model: input.model } : {}),
    ...(input.color ? { color: input.color } : {}),
    ...(input.storage ? { additionalProperty: [{ '@type': 'PropertyValue', name: 'Storage', value: input.storage }] } : {}),
    ...(input.image ? { image: input.image } : {}),
    ...(input.condition ? { itemCondition: 'https://schema.org/UsedCondition' } : {}),
    offers: offer,
  }
}

export function getServiceJsonLd(input: { name: string; description: string; path: string }) {
  const siteUrl = getSiteUrl()
  if (!siteUrl) return null

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    provider: { '@id': `${siteUrl}#organization` },
    areaServed: [
      { '@type': 'City', name: 'Ikeja' },
      { '@type': 'Country', name: 'Nigeria' },
    ],
  }
}
