import './globals.css'
import './home.css'
import './premium-experience.css'
import './navigation.css'
import './devices.css'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '')

export const metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: 'Musthine Gadgets | Devices, Repairs and Clear Gadget Help in Ikeja',
  description: 'Explore exact devices, check a used iPhone before you pay, or get clear repair guidance from Musthine Gadgets in Computer Village, Ikeja, Lagos.',
  openGraph: {
    title: 'Musthine Gadgets | Gadget help, made clear',
    description: 'Devices, used-phone checks and repair guidance from Computer Village, Ikeja, Lagos.',
    siteName: 'Musthine Gadgets',
    locale: 'en_NG',
    type: 'website',
    images: [{ url: '/architecture-city-view.jpg', width: 1600, height: 2395, alt: 'A calm apartment interior beside a city-facing window' }],
  },
  twitter: { card: 'summary_large_image', title: 'Musthine Gadgets | Gadget help, made clear', description: 'Devices, used-phone checks and repair guidance from Computer Village, Ikeja, Lagos.', images: ['/architecture-city-view.jpg'] },
}

export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en-NG"><body>{children}</body></html>
}
