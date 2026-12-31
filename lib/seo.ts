import type { Metadata } from 'next'
import { absoluteUrl, SITE_LOCALE, SITE_NAME, SITE_OG_IMAGE } from './site'

type PageMetadataOptions = {
  image?: string
  imageAlt?: string
  type?: 'website' | 'article'
  noIndex?: boolean
}

export function pageMetadata(
  path: string,
  title: string,
  description: string,
  options: PageMetadataOptions = {},
): Metadata {
  const canonical = absoluteUrl(path)
  const imageUrl = options.image ?? SITE_OG_IMAGE
  const imageAlt = options.imageAlt ?? `${SITE_NAME} — Gadget help, made clear`
  const ogImages = [
    imageUrl === SITE_OG_IMAGE
      ? { url: imageUrl, width: 1200, height: 630, alt: imageAlt }
      : { url: imageUrl, alt: imageAlt },
  ]

  return {
    title,
    description,
    ...(canonical ? { alternates: { canonical } } : {}),
    openGraph: {
      title,
      description,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      type: options.type ?? 'website',
      ...(canonical ? { url: canonical } : {}),
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
    ...(options.noIndex
      ? { robots: { index: false, follow: false, nocache: true } }
      : { robots: { index: true, follow: true } }),
  }
}
