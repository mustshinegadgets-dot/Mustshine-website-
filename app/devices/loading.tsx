export default function DevicesLoading() {
  return <main className="site-shell catalog-page catalog-loading" aria-busy="true" aria-live="polite">
    <p className="kicker">MUSTHINE / LIVE DEVICES</p>
    <h1>Checking the current shelf.</h1>
    <p>Loading published devices and their photographs…</p>
    <div className="catalog-loading-grid" aria-hidden="true">{[1, 2, 3].map(item => <div className="catalog-loading-card" key={item}><span /><i /><i /><i /></div>)}</div>
  </main>
}
