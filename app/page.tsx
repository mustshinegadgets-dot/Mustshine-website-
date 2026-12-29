import Link from 'next/link'

const whatsappHref = 'https://wa.me/2348066025051?text=Hello%20Mustshine%20Gadgets%2C%20I%20need%20help%20with%20my%20gadget.'

const choices = [
  { number: '01', eyebrow: 'Repair guidance', title: 'My device is misbehaving', body: 'Start with the symptom. We’ll show likely causes, safe things to try, and when to bring it in.', href: '/repairs', tone: 'choice-blue' },
  { number: '02', eyebrow: 'Used iPhone check', title: 'Check before I pay', body: 'Run the important checks before you hand over your money for a used phone.', href: '/check-before-you-pay', tone: 'choice-light' },
  { number: '03', eyebrow: 'Real stock', title: 'See devices we have', body: 'Browse exact units with real photos, battery health, condition marks, and test results.', href: '/devices', tone: 'choice-light' },
  { number: '04', eyebrow: 'Not listed?', title: 'Request a gadget', body: 'Tell us what you need and your budget. We’ll check—without promising what we can’t source.', href: '/request', tone: 'choice-navy' },
]

export default function Home() {
  return (
    <main className="site-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Mustshine Gadgets home"><img src="/mustshine-logo.png" alt="Mustshine Gadgets" /></Link>
        <nav className="topnav" aria-label="Main navigation">
          <Link href="/devices">Devices</Link><Link href="/repairs">Repairs</Link><Link className="nav-action" href={whatsappHref}>WhatsApp us <span aria-hidden="true">↗</span></Link>
        </nav>
      </header>

      <section className="hero" id="start">
        <div className="hero-copy">
          <p className="kicker"><span className="kicker-dot" /> Gadget help, made clear</p>
          <h1>What’s the <em>problem?</em></h1>
          <p className="hero-lede">Whether your phone is acting up or you’re about to buy one, start here. Know what to check, what it may cost, and what to do next.</p>
          <div className="hero-actions"><Link className="primary-button" href="#choices">Find my next step <span aria-hidden="true">↓</span></Link><Link className="text-link" href={whatsappHref}>Talk to Mustshine on WhatsApp <span aria-hidden="true">↗</span></Link></div>
        </div>
        <div className="hero-proof" aria-label="Mustshine promise">
          <div className="proof-mark">MS<span>+</span></div><p className="proof-label">The Mustshine promise</p><p className="proof-copy">Know what you’re paying for. Know what to do when your gadget acts up.</p><div className="proof-rule" /><p className="proof-location">Computer Village · Ikeja, Lagos</p>
        </div>
      </section>

      <section className="choices-section" id="choices" aria-labelledby="choices-heading">
        <div className="section-heading"><div><p className="kicker">Choose your way forward</p><h2 id="choices-heading">Start with what brought you here.</h2></div><p className="section-note">Simple answers first. A Mustshine technician when you need one.</p></div>
        <div className="choice-list">{choices.map((choice) => <Link className={`choice-card ${choice.tone}`} href={choice.href} key={choice.number}><span className="choice-number">{choice.number}</span><span className="choice-content"><span className="choice-eyebrow">{choice.eyebrow}</span><strong>{choice.title}</strong><span className="choice-body">{choice.body}</span></span><span className="choice-arrow" aria-hidden="true">↗</span></Link>)}</div>
      </section>

      <section className="trust-strip" aria-label="Why Mustshine"><div><span className="trust-icon">01</span><p><strong>Exact units.</strong><br />Not just a model name.</p></div><div><span className="trust-icon">02</span><p><strong>Real checks.</strong><br />Battery, parts and condition.</p></div><div><span className="trust-icon">03</span><p><strong>Clear next steps.</strong><br />No confident guesses.</p></div></section>

      <footer className="footer"><div><p className="footer-name">Mustshine Gadgets</p><p className="footer-muted">No 7 Otigba Street, Computer Village, Ikeja, Lagos</p></div><div className="footer-links"><a href="mailto:mustshinegadgets@gmail.com">mustshinegadgets@gmail.com</a><Link href="/admin">Staff login</Link></div></footer>
    </main>
  )
}
