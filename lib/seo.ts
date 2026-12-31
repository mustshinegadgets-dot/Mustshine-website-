import type { Metadata } from 'next'

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mustshine-website.vercel.app').replace(/\\/+$/, '')

export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: new URL(path, `${siteUrl}/`).toString() },
  }
}
