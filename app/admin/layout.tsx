import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Staff Inventory Admin | Musthine Gadgets',
  description: 'Private Musthine Gadgets inventory management area.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children
}
