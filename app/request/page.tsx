import Link from 'next/link'

export default function RequestPage() {
  return <main className="placeholder-page"><Link className="back-link" href="/">← Back home</Link><p className="kicker">Not listed?</p><h1>Request a gadget.</h1><p>Tell us the product, model, budget, and an optional link. We’ll check what we can source.</p><div className="placeholder-note">The request form is being connected to WhatsApp and Supabase.</div></main>
}
