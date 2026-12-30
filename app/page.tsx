import Link from 'next/link'
import SiteFooter from './components/site-footer'
import SiteHeader from './components/site-header'
import DeviceShowcase from './components/device-showcase'
import { DeviceIllustration } from './components/device-illustration'
import { getAvailableUnits, displayModel, formatPrice, type PublicUnit } from '../lib/catalog'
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

function JourneyArtwork({ kind, unit }: { kind: string; unit?: PublicUnit }) {
  const photo = unit?.media.find(item => item.view === 'front')?.url ?? unit?.media.find(item => item.url)?.url
  if (kind === 'device') return photo
    ? <img className="path-device-photo" src={photo} alt={`${displayModel(unit)} from current live inventory`} loading="lazy" />
    : <DeviceIllustration kind="phone" label="Illustrative smartphone device form" />
  if (kind === 'repair') return <div className="path-repair-art" aria-hidden="true"><DeviceIllustration kind="phone" focus="screen" label="Phone screen service illustration" /><span className="repair-tool"><i /><b /></span><span className="repair-art-rule" /></div>
  if (kind === 'inspect') return <DeviceIllustration kind="phone" view="rear" focus="camera" label="Phone camera inspection illustration" />
  return <div className="path-request-art" aria-hidden="true"><DeviceIllustration kind="laptop" /><DeviceIllustration kind="watch" /><DeviceIllustration kind="audio" /></div>
}

export default async function Home() {
  const { units, failed } = await getAvailableUnits()
  const featuredUnits = units.slice(0, 3)
  const featuredRepairs = repairFlows.slice(0, 4)
  const firstUnit = featuredUnits[0]
  const journeyItems = journeys.map(journey => ({ ...journey, unit: journey.kind === 'device' ? firstUnit : undefined }))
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
        {journeyItems.map((journey) => <Link className={`path-panel path-panel-${journey.kind}`} href={journey.href} key={journey.number}>
          <div className="path-panel-copy"><span className="path-panel-index">{journey.number} <i>/</i> {journey.label}</span><strong>{journey.title}</strong><span className="path-panel-body">{journey.body}</span><span className="path-panel-cta">Explore this path <b aria-hidden="true">↗</b></span></div>
          <div className="path-panel-art"><JourneyArtwork kind={journey.kind} unit={journey.unit} /></div>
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
      <div className="home-inspection-intro"><p className="home-kicker home-kicker-light">Before a used-device handover</p><h2 id="inspection-heading">Confidence comes from <em>knowing.</em></h2><p>Follow a simple guided check with the phone in front of you. Record what you can confirm, and what still needs a closer look.</p><Link className="home-button home-button-light" href="/check-before-you-pay">Start the 7-step phone check <span aria-hidden="true">↗</span></Link><span className="home-inspection-note">Buyer guidance, not a professional diagnostic certification.</span></div>
      <div className="home-inspection-list">{['Screen and touch', 'Buttons and cameras', 'Charging and sound', 'Frame, battery and features'].map((point, index) => <div className="home-inspection-item" key={point}><span className="home-inspection-number">0{index + 1}</span><strong>{point}</strong><span className="home-inspection-toggle" aria-hidden="true">↗</span></div>)}</div>
    </section>

    <section className="home-repairs" aria-labelledby="repairs-heading">
      <div className="home-section-head home-repairs-head"><div><p className="home-kicker">For the device you rely on</p><h2 id="repairs-heading">Keep it working.<br /><em>Know what to do.</em></h2></div><div className="home-section-aside"><p>Start with the symptom. A screen can guide you through likely causes, but a technician needs to inspect the device to confirm a repair.</p><Link className="home-outline-link" href="/repairs">Explore all repair guidance <span aria-hidden="true">↗</span></Link></div></div>
      <div className="home-repair-list">{featuredRepairs.map((flow, index) => <Link href={`/repairs/${flow.slug}`} className="home-repair-row" key={flow.slug}><span className="home-repair-number">0{index + 1}</span><strong>{flow.title}</strong><span className="home-repair-summary">{flow.short}</span><span className="home-repair-arrow" aria-hidden="true">↗</span></Link>)}</div>
      <div className="home-repair-bottom"><span>Phones · laptops · battery · screen · back glass · Face ID · camera · speaker</span><a href={whatsappLink('Hi Musthine, I need a repair check for my device.')}>Ask about a repair <span aria-hidden="true">↗</span></a></div>
    </section>

    <section className="home-human" aria-labelledby="human-heading">
      <div className="home-human-heading"><p className="home-kicker">A real person, a clear answer</p><h2 id="human-heading">Good service should feel <em>personal.</em></h2><p>Honest recommendations start with listening. Ask a question, talk through what you need, or bring the device to Musthine in Computer Village.</p><a className="home-text-link" href={supportLink}>Talk to the team on WhatsApp <span aria-hidden="true">↗</span></a></div>
      <div className="home-location-card"><div className="home-location-map" aria-hidden="true"><span className="home-map-road home-map-road-one" /><span className="home-map-road home-map-road-two" /><span className="home-map-pin">M</span><span className="home-map-coordinates">COMPUTER VILLAGE<br />IKEJA · LAGOS</span></div><div className="home-location-copy"><span className="home-location-label">COME BY</span><h3>Let’s make the next step clear.</h3><p>No 7 Otigba Street<br />Computer Village, Ikeja, Lagos</p><a href="https://maps.google.com/?q=No+7+Otigba+Street%2C+Computer+Village%2C+Ikeja%2C+Lagos">Get directions <span aria-hidden="true">↗</span></a></div></div>
    </section>

    <section className="home-final-cta" aria-labelledby="final-heading">
      <div><p className="home-kicker home-kicker-light">Your next move, made clearer</p><h2 id="final-heading">Your next device<br />starts <em>here.</em></h2><p>Tell us what you’re looking for. We’ll help you figure out the right next step.</p></div>
      <div className="home-final-actions"><Link className="home-button home-button-light" href="/request">Request a gadget <span aria-hidden="true">↗</span></Link><a className="home-final-whatsapp" href={supportLink}>Or talk it through on WhatsApp <span aria-hidden="true">↗</span></a></div>
      <span className="home-final-mark" aria-hidden="true">M</span>
    </section>

    <SiteFooter />
  </main>
}
