import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import './globals.css'
import './home.css'
import './premium-experience.css'
import './navigation.css'
import './devices.css'
import JsonLd from './components/json-ld'
import {
  getOrganizationJsonLd,
  getSiteUrl,
  getWebSiteJsonLd,
  SITE_DESCRIPTION,
  SITE_LOCALE,
  SITE_NAME,
  SITE_OG_IMAGE,
} from '../lib/site'

const siteUrl = getSiteUrl()
const gscVerification = process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim()
const gaMeasurementId = process.env.NEXT_PUBLIC_GA_ID?.trim()
const validGaId = gaMeasurementId && /^G-[A-Z0-9]+$/i.test(gaMeasurementId) ? gaMeasurementId : null

export const viewport: Viewport = {
  themeColor: '#081a33',
}

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  applicationName: SITE_NAME,
  title: 'Musthine Gadgets | Phones, Repairs & Gadgets in Ikeja, Lagos',
  description: SITE_DESCRIPTION,
  keywords: [
    'Musthine Gadgets',
    'iPhones in Ikeja',
    'phones in Computer Village Lagos',
    'UK used iPhones Nigeria',
    'Nigerian used phones',
    'phone repair guidance Ikeja',
    'used iPhone check',
    'gadgets Nigeria',
  ],
  openGraph: {
    title: 'Musthine Gadgets | Phones, Repairs & Gadgets in Ikeja, Lagos',
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
    type: 'website',
    ...(siteUrl ? { url: siteUrl } : {}),
    images: [{ url: SITE_OG_IMAGE, width: 1200, height: 630, alt: 'Musthine Gadgets — Gadget help, made clear' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Musthine Gadgets | Phones, Repairs & Gadgets in Ikeja, Lagos',
    description: SITE_DESCRIPTION,
    images: [SITE_OG_IMAGE],
  },
  robots: { index: true, follow: true },
  ...(gscVerification ? { verification: { google: gscVerification } } : {}),
}

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG">
      <body>
        <JsonLd data={getOrganizationJsonLd()} />
        <JsonLd data={getWebSiteJsonLd()} />
        {children}
        {validGaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${validGaId}`} strategy="afterInteractive" />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${validGaId}', { anonymize_ip: true });`}
            </Script>
          </>
        )}
      </body>
    </html>
  )
}
