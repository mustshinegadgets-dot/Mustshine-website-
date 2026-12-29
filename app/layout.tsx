import './globals.css'

export const metadata = {
  title: 'Mustshine Gadgets | Know what to do next',
  description: 'Repair guidance, exact devices, and clear gadget help from Mustshine Gadgets in Computer Village, Ikeja.',
}

export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}
