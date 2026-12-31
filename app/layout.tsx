import './globals.css'
import './home.css'
import './premium-experience.css'
import './navigation.css'
import './devices.css'

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://mustshine-website.vercel.app').replace(/\\/+$/, '')

const officialSocialProfiles = [
  'https://www.tiktok.com/@mustshine.gadgets',
  'https://www.instagram.com/mustshine.gadgets/',
]

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Musthine Gadgets | Devices, Repairs and Clear Gadget Help in Ikeja',
  description: 'Explore available phones and gadgets, check a used iPhone before you pay, or get clear repair guidance from Musthine Gadgets in Computer Village, Ikeja, Lagos.',
  openGraph: {
    title: 'Musthine Gadgets | Gadget help, made clear',
    description: 'Explore phones and gadgets, used-phone checks and repair guidance from Musthine Gadgets in Computer Village, Ikeja, Lagos.',
    siteName: 'Musthine Gadgets',
    url: siteUrl,
    locale: 'en_NG',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Musthine Gadgets | Gadget help, made clear',
    description: 'Phones, gadgets, used-phone checks and repair guidance in Ikeja, Lagos.',
  },
}

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Musthine Gadgets',
  url: siteUrl,
  description: 'Musthine Gadgets helps customers explore phones and gadgets, check used devices before buying, and get clear device repair guidance in Computer Village, Ikeja, Lagos, Nigeria.',
  email: 'mustshinegadgets@gmail.com',
  sameAs: officialSocialProfiles,
}

export default function Root({ children }: { children: React.ReactNode }) {
  const structuredData = JSON.stringify(organizationJsonLd).replace(/</g, '\\u003c')

  return (
    <html lang="en-NG">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
        {children}
      </body>
    </html>
  )
}
