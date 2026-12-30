import Image from 'next/image'
import Link from 'next/link'
import SiteFooter from './components/site-footer'
import SiteHeader from './components/site-header'
import { getAvailableUnits, displayModel, formatPrice } from '../lib/catalog'
import { whatsappLink } from '../lib/contact'
import { repairFlows } from '../lib/repair-content'
import { pageMetadata } from '../lib/seo'

export const dynamic = 'force-dynamic'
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
    body: 'Work through Face ID, battery, display, parts history and the handover with the seller.',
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

const inspectionPoints = [
  { number: '01', title: 'Battery health', text: 'Open Settings → Battery and review Maximum Capacity and any service message. The menu name can vary by iPhone model and iOS version.' },
  { number: '02', title: 'Face ID', text: 'Test it several times with the seller present. If it cannot be set up or is unavailable, pause and ask why.' },
  { number: '03', title: 'Display and True Tone', text: 'Check touch across the whole screen, brightness, colour and True Tone in Display & Brightness where the model supports it.' },
  { number: '04', title: 'Parts and service history', text: 'On supported models, open Settings → General → About. Read any part history labels and ask for context.' },
  { number: '05', title: 'Apple Account and Activation Lock', text: 'The seller should erase the phone. Begin setup and stop if it asks for the previous owner’s account.' },
  { number: '06', title: 'Call and physical condition', text: 'Make a test call, listen to both ends, check buttons and ports, and look closely at the frame and glass.' },
]

function JourneyMark({ kind }: { kind: string }) {
  if (kind === 'device') return <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="5" width="20" height="38" rx="4" /><path d="M20 10h8M22 37h4" /></svg>
  if (kind === 'repair') return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M29 8a11 11 0 0 0 11 14L24 38a5 5 0 0 1-7-7L33 15A11 11 0 0 0 29 8Z" /><path d="m17 31 7 7" /></svg>
  if (kind === 'inspect') return <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="21" cy="21" r="12" /><path d="m30 30 10 10M16 21l4 4 7-8" /></svg>
  return <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 7v34M7 24h34" /><circle cx="24" cy="24" r="18" /></svg>
}

export default async function Home() {
  const { units, failed } = await getAvailableUnits()
  const featuredUnits = units.slice(0, 3)
  const featuredRepairs = repairFlows.slice(0, 4)
  const swapLink = whatsappLink('Hi Musthine, I want to ask about selling or swapping my device.')
  const supportLink = whatsappLink('Hi Musthine, I need help choosing my next device.')

  return <main className="site-shell home-page">
    <SiteHeader />

    <section className="home-hero" id="start" aria-labelledby="home-heading">
      <div className="home-hero-copy">
        <p className="home-eyebrow"><span className="home-live-dot" /> MUSTHINE GADGETS <span className="home-eyebrow-divider">·</span> IKEJA, LAGOS</p>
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
      <div className="home-hero-visual">
        <div className="home-hero-photo">
          <Image src="/architecture-city-view.jpg" alt="A calm apartment interior beside a large window overlooking city buildings" fill priority sizes="(max-width: 760px) 100vw, 48vw" />
          <div className="home-photo-shade" />
          <span className="home-photo-coordinate">06°36′N · 03°20′E</span>
          <div className="home-photo-caption"><span>START WITH WHAT YOU NEED</span><strong>A better next step is close.</strong></div>
        </div>
        <div className="home-hero-stamp"><span>CV</span><p>Computer Village<br /><strong>Ikeja, Lagos</strong></p><span className="home-stamp-arrow" aria-hidden="true">↗</span></div>
      </div>
    </section>

    <section className="home-journeys" id="journeys" aria-labelledby="journeys-heading">
      <div className="home-section-head">
        <div><p className="home-kicker">A clear place to begin</p><h2 id="journeys-heading">What brings you <em>here?</em></h2></div>
        <p className="home-section-note">Choose a path. We’ll keep the next step clear.</p>
      </div>
      <div className="home-journey-grid">
        {journeys.map((journey) => <Link className={`home-journey home-journey-${journey.kind}`} href={journey.href} key={journey.number}>
          <span className="home-journey-top"><span className="home-journey-number">{journey.number}</span><span className="home-journey-mark"><JourneyMark kind={journey.kind} /></span></span>
          <span className="home-journey-label">{journey.label}</span>
          <strong>{journey.title}</strong>
          <span className="home-journey-body">{journey.body}</span>
          <span className="home-journey-next">See what happens next <span aria-hidden="true">↗</span></span>
        </Link>)}
      </div>
      <p className="home-swap-note">Thinking of a change? <a href={swapLink}>Ask about a device swap or selling yours on WhatsApp <span aria-hidden="true">↗</span></a></p>
    </section>

    <section className="home-devices" aria-labelledby="devices-heading">
      <div className="home-section-head home-devices-head">
        <div><p className="home-kicker">The current shelf</p><h2 id="devices-heading">Good technology.<br /><em>Better choices.</em></h2></div>
        <div className="home-section-aside"><p>Real units, real details. Prices and availability can change, so confirm before making a trip.</p><Link className="home-outline-link" href="/devices">See all available devices <span aria-hidden="true">↗</span></Link></div>
      </div>
      {failed ? <div className="home-device-empty home-device-error"><span className="home-empty-index">SHELF / LIVE</span><h3>We couldn’t load the current stock.</h3><p>Send the model you have in mind and Musthine can check what is available today.</p><a className="home-button home-button-dark" href={whatsappLink('Hi Musthine, please help me check the devices available today.')}>Ask on WhatsApp <span aria-hidden="true">↗</span></a></div>
        : featuredUnits.length ? <div className="home-device-grid">{featuredUnits.map((unit, index) => {
          const photo = unit.media.find(item => item.view === 'front')?.url ?? unit.media.find(item => item.url)?.url
          return <Link className="home-device-card" href={`/devices/${unit.id}`} key={unit.id}>
            <div className="home-device-photo">
              {photo ? <img src={photo} alt={`${displayModel(unit)} exact unit ${unit.ref}`} width="900" height="700" loading="lazy" decoding="async" /> : <span className="home-device-no-photo">Musthine<br />unit {unit.ref}</span>}
              <span className="home-device-availability"><i /> Available now</span>
              <span className="home-device-serial">0{index + 1} / LIVE UNIT</span>
            </div>
            <div className="home-device-card-copy"><div><span className="home-device-ref">{unit.ref}</span><span className="home-device-condition">{unit.condition?.replaceAll('_', ' ') ?? 'Condition recorded'}</span></div><h3>{displayModel(unit)}</h3><p className="home-device-specs">{[unit.storage, unit.colour, unit.battery_health ? `${unit.battery_health} battery` : null].filter(Boolean).join(' · ') || 'Details recorded on the unit page'}</p><div className="home-device-card-foot"><strong>{formatPrice(unit.price_naira)}</strong><span>See this unit <span aria-hidden="true">↗</span></span></div></div>
          </Link>
        })}</div>
        : <div className="home-device-empty"><span className="home-empty-index">SHELF / UPDATED AS UNITS ARE PUBLISHED</span><h3>The next exact device will appear here.</h3><p>We only show live units with their own recorded details. If you have a particular model in mind, request it and we’ll check.</p><div className="home-empty-actions"><Link className="home-button home-button-dark" href="/request">Request a gadget <span aria-hidden="true">↗</span></Link><Link className="home-text-link" href="/devices">Visit the device shelf <span aria-hidden="true">↗</span></Link></div></div>}
      <p className="home-data-note"><span aria-hidden="true">↳</span> Device information comes from Musthine’s live inventory. We don’t fill the shelf with catalogue images.</p>
    </section>

    <section className="home-inspection" aria-labelledby="inspection-heading">
      <div className="home-inspection-intro"><p className="home-kicker home-kicker-light">Before a used-device handover</p><h2 id="inspection-heading">Confidence comes from <em>knowing.</em></h2><p>Take a moment with the phone in front of you. Check the details and ask about anything you can’t confirm.</p><Link className="home-button home-button-light" href="/check-before-you-pay">Run the full used iPhone check <span aria-hidden="true">↗</span></Link><span className="home-inspection-note">A guide for buyers. No inspection result is assumed.</span></div>
      <div className="home-inspection-list">{inspectionPoints.map(point => <details className="home-inspection-item" key={point.number}><summary><span className="home-inspection-number">{point.number}</span><strong>{point.title}</strong><span className="home-inspection-toggle" aria-hidden="true">+</span></summary><p>{point.text}</p></details>)}</div>
    </section>

    <section className="home-repairs" aria-labelledby="repairs-heading">
      <div className="home-section-head home-repairs-head"><div><p className="home-kicker">For the device you rely on</p><h2 id="repairs-heading">Keep it working.<br /><em>Know what to do.</em></h2></div><div className="home-section-aside"><p>Start with the symptom. A screen can guide you through likely causes, but a technician needs to inspect the device to confirm a repair.</p><Link className="home-outline-link" href="/repairs">Explore all repair guidance <span aria-hidden="true">↗</span></Link></div></div>
      <div className="home-repair-list">{featuredRepairs.map((flow, index) => <Link href={`/repairs/${flow.slug}`} className="home-repair-row" key={flow.slug}><span className="home-repair-number">0{index + 1}</span><strong>{flow.title}</strong><span className="home-repair-summary">{flow.short}</span><span className="home-repair-arrow" aria-hidden="true">↗</span></Link>)}</div>
      <div className="home-repair-bottom"><span>Phones · laptops · battery · screen · back glass · Face ID · camera · speaker</span><a href={whatsappLink('Hi Musthine, I need a repair check for my device.')}>Ask about a repair <span aria-hidden="true">↗</span></a></div>
    </section>

    <section className="home-human" aria-labelledby="human-heading">
      <div className="home-human-heading"><p className="home-kicker">A real person, a clear answer</p><h2 id="human-heading">Good service should feel <em>personal.</em></h2><p>Honest recommendations start with listening. Ask a question, talk through what you need, or bring the device to Musthine in Computer Village.</p><a className="home-text-link" href={supportLink}>Talk to the team on WhatsApp <span aria-hidden="true">↗</span></a></div>
      <div className="home-location-card"><div className="home-location-map" aria-hidden="true"><span className="home-map-ring home-map-ring-one" /><span className="home-map-ring home-map-ring-two" /><span className="home-map-road home-map-road-one" /><span className="home-map-road home-map-road-two" /><span className="home-map-pin">M</span><span className="home-map-coordinates">COMPUTER VILLAGE<br />IKEJA · LAGOS</span></div><div className="home-location-copy"><span className="home-location-label">COME BY</span><h3>Let’s make the next step clear.</h3><p>No 7 Otigba Street<br />Computer Village, Ikeja, Lagos</p><a href="https://maps.google.com/?q=No+7+Otigba+Street%2C+Computer+Village%2C+Ikeja%2C+Lagos">Get directions <span aria-hidden="true">↗</span></a></div></div>
    </section>

    <section className="home-final-cta" aria-labelledby="final-heading">
      <div><p className="home-kicker home-kicker-light">Your next move, made clearer</p><h2 id="final-heading">Your next device<br />starts <em>here.</em></h2><p>Tell us what you’re looking for. We’ll help you figure out the right next step.</p></div>
      <div className="home-final-actions"><Link className="home-button home-button-light" href="/request">Request a gadget <span aria-hidden="true">↗</span></Link><a className="home-final-whatsapp" href={supportLink}>Or talk it through on WhatsApp <span aria-hidden="true">↗</span></a></div>
      <span className="home-final-mark" aria-hidden="true">M</span>
    </section>

    <SiteFooter />
  </main>
}
