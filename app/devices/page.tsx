import Link from 'next/link'

export default function DevicesPage() {
  return <main className="placeholder-page"><Link className="back-link" href="/">← Back home</Link><p className="kicker">Real stock</p><h1>See the exact devices we have.</h1><p>Real photos, battery health, condition marks, and test results—not just a model name.</p><div className="placeholder-note">The live catalog is being connected to current Supabase stock.</div></main>
}
