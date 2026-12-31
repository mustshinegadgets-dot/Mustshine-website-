import Link from 'next/link'
import SiteFooter from './components/site-footer'
import SiteHeader from './components/site-header'
import DeviceShowcase from './components/device-showcase'
import { DeviceIllustration } from './components/device-illustration'
import { whatsappLink } from '../lib/contact'
import { pageMetadata } from '../lib/seo'

export const metadata = pageMetadata('/', 'Musthine Gadgets | Devices, Repairs and Gadget Help in Ikeja', 'Discover quality devices, get repair guidance, and check a used iPhone before you pay at Musthine Gadgets in Computer Village, Ikeja, Lagos.')

const journeys = [
  {
    number: '01',
    label: 'Available devices',
    title: 'Find the right technology.',
    body: 'See exact units, real photos, recorded condition and the details that matter before you ask.',
    href: '/devices',
    kind: 'device',
  },
  {
    number: '02',
    label: 'Repair guidance',
    title: 'Get a clearer next step.',
    body: 'Start with what your device is doing. Learn likely causes, safe checks and when to bring it in.',
    href: '/repairs',
    kind: 'repair',
  },
  {
    number: '03',
    label: 'Used-phone check',
    title: 'Check before you pay.',
    body: 'Check the screen, buttons, cameras, charging, sound and important settings with a simple guide.',
    href: '/check-before-you-pay',
    kind: 'inspect',
  },
  {
    number: '04',
    label: 'Not on the shelf?',
    title: 'Request a gadget.',
    body: 'Send the model and budget. Musthine will check what may be available, without promising stock.',
    href: '/request',
    kind: 'request',
  },
]

function JourneyArtwork({ kind }: { kind: string }) {
  if (kind === 'device') return <DeviceIllustration kind="phone" label="Illustrative smartphone device form" />
  if (kind === 'repair') return <div className="path-repair-art" aria-hidden="true"><DeviceIllustration kind="phone" focus="screen" label="Phone screen service illustration" /><span className="repair-tool"><i /><b /></span><span className="repair-art-rule" /></div>
  if (kind === 'inspect') return <DeviceIllustration kind="phone" view="rear" focus="camera" label="Phone camera inspection illustration" />
  return <div className="path-request-art" aria-hidden="true"><DeviceIllustration kind="laptop" /><DeviceIllustration kind="watch" /><DeviceIllustration kind="audio" /></div>
}

export default async function Home() {
  const swapLink = whatsappLink('Hi Musthine, I want to ask about selling or swapping my device.')
  const supportLink = whatsappLink('Hi Musthine, I need help choosing my next device.')

  return <main className="site-shell home-page">
    <SiteHeader />

    <section className="home-hero" id="start" aria-labelledby="home-heading">
      <div className="home-hero-copy">
        <p className="home-eyebrow">MUSTHINE GADGETS <span className="home-eyebrow-divider">/</span> IKEJA, LAGOS</p>
        <h1 id="home-heading">Technology should feel <em>this simple.</em></h1>
        <p className="home-hero-lede">Discover quality devices, get repairs you can trust, and make your next technology purchase with confidence.</p>
        <div className="home-hero-actions">
          <Link className="home-button home-button-dark" href="/devices">Explore devices <span aria-hidden="true">↗</span></Link>
          <Link className="home-text-link" href="#journeys">How we help <span aria-hidden="true">↓</span></Link>
        </div>
        <div className="home-quick-links" aria-label="Quick customer journeys">
          <Link href="/devices">Devices <span aria-hidden="true">↗</span></Link>
          <Link href="/repairs">Repairs <span aria-hidden="true">↗</span></Link>
          <a href={swapLink}>Buy, sell or swap <span aria-hidden="true">↗</span></a>
          <Link href="/check-before-you-pay">Used-device check <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
      <div className="home-hero-showcase"><DeviceShowcase /></div>
    </section>

    <section className="home-journeys" id="journeys" aria-labelledby="journeys-heading">
      <div className="path-section-heading">
        <div><p className="home-kicker">Four ways we can help</p><h2 id="journeys-heading">Start with the thing <em>you need.</em></h2></div>
        <p className="home-section-note">Good guidance starts in the right place. Choose a path and see the next step clearly.</p>
      </div>
      <div className="path-editorial-grid">
        {journeys.map((journey) => <Link className={`path-panel path-panel-${journey.kind}`} href={journey.href} key={journey.number}>
          <div className="path-panel-copy"><span className="path-panel-index">{journey.number} <i>/</i> {journey.label}</span><strong>{journey.title}</strong><span className="path-panel-body">{journey.body}</span><span className="path-panel-cta">Explore this path <b aria-hidden="true">↗</b></span></div>
          <div className="path-panel-art"><JourneyArtwork kind={journey.kind} /></div>
        </Link>)}
      </div>
      <p className="home-swap-note">Thinking of a change? <a href={swapLink}>Ask about a device swap or selling yours on WhatsApp <span aria-hidden="true">↗</span></a></p>
    </section>

    <section className="home-inspection" aria-labelledby="inspection-heading">
      <div className="home-inspection-intro"><p className="home-kicker home-kicker-light">Before a used-device handover</p><h2 id="inspection-heading">Confidence comes from <em>knowing.</em></h2><p>Follow a simple guided check with the phone in front of you. Record what you can confirm, and what still needs a closer look.</p><Link className="home-button home-button-light" href="/check-before-you-pay">Start the 7-step phone check <span aria-hidden="true">↗</span></Link><span className="home-inspection-note">Buyer guidance, not a professional diagnostic certification.</span></div>
      <div className="home-inspection-list">{['Screen and touch', 'Buttons and cameras', 'Charging and sound', 'Frame, battery and features'].map((point, index) => <div className="home-inspection-item" key={point}><span className="home-inspection-number">0{index + 1}</span><strong>{point}</strong><span className="home-inspection-toggle" aria-hidden="true">↗</span></div>)}</div>
    </section>

    <section className="home-human" aria-labelledby="human-heading">
      <div className="home-human-heading"><p className="home-kicker">A real person, a clear answer</p><h2 id="human-heading">Good service should feel <em>personal.</em></h2><p>Honest recommendations start with listening. Ask a question, talk through what you need, or bring the device to Musthine in Computer Village.</p><a className="home-text-link" href={supportLink}>Talk to the team on WhatsApp <span aria-hidden="true">↗</span></a></div>
      <div className="home-location-card"><div className="home-location-map" aria-hidden="true"><span className="home-map-road home-map-road-one" /><span className="home-map-road home-map-road-two" /><span className="home-map-pin" /><span className="home-map-coordinates">COMPUTER VILLAGE<br />IKEJA · LAGOS</span></div><div className="home-location-copy"><span className="home-location-label">COME BY</span><h3>Let’s make the next step clear.</h3><p>No 7 Otigba Street<br />Computer Village, Ikeja, Lagos</p><a href="https://maps.google.com/?q=No+7+Otigba+Street%2C+Computer+Village%2C+Ikeja%2C+Lagos">Get directions <span aria-hidden="true">↗</span></a></div></div>
    </section>

    <SiteFooter />
  </main>
}
