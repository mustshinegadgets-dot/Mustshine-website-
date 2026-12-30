import type { Metadata } from 'next'

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '')
  return {
    title,
    description,
    ...(siteUrl ? { alternates: { canonical: new URL(path, `${siteUrl}/`).toString() } } : {}),
  }
}
