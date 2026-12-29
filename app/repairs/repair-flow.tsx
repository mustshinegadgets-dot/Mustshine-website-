'use client'

import Link from 'next/link'
import { useState } from 'react'
import { RepairFlow } from '../../lib/repair-content'

const whatsappNumber = '2348066025051'

export default function RepairFlowView({ flow }: { flow: RepairFlow }) {
  const [step, setStep] = useState<'context' | 'guidance'>('context')
  const [urgent, setUrgent] = useState(false)
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi Mustshine, I need help with my ${flow.title.toLowerCase()} problem.`)}`

  return <>
    <div className="flow-progress"><span className={step === 'context' ? 'active' : ''}>01 Situation</span><span className={step === 'guidance' ? 'active' : ''}>02 Next step</span></div>
    {step === 'context' && <section className="flow-question"><p className="kicker">Before home tips</p><h2>Has the device touched water or fallen recently?</h2><p>That detail changes what is safe to try. If you are not sure, choose yes.</p><div className="flow-actions"><button className="primary-button" onClick={() => { setUrgent(true); setStep('guidance') }}>Yes / not sure <span aria-hidden="true">→</span></button><button className="secondary-button" onClick={() => { setUrgent(false); setStep('guidance') }}>No, not recently <span aria-hidden="true">→</span></button></div></section>}
    {step === 'guidance' && <section className="flow-guidance">
      {urgent ? <div className="urgent-panel"><p className="kicker">Bring it in</p><h2>Skip home troubleshooting for now.</h2><p>Water or impact can make a small symptom worse when the phone is powered or pressed. Keep it dry, do not charge it if it is hot or swelling, and let Mustshine inspect it.</p><a className="primary-button" href={whatsappHref}>Contact Mustshine <span aria-hidden="true">↗</span></a></div> : <>
        {flow.urgentWarning && <div className="warning-panel"><strong>Important for battery problems</strong><span>{flow.urgentWarning}</span></div>}
        <div className="guidance-grid"><article><p className="kicker">Likely causes</p><h2>What may be happening</h2><ul>{flow.likelyCauses.map(item => <li key={item}>{item}</li>)}</ul></article><article><p className="kicker">Safe things to try</p><h2>What you can check</h2><ul>{flow.safeToTry.map(item => <li key={item}>{item}</li>)}</ul></article><article><p className="kicker">Bring it in when</p><h2>When to stop guessing</h2><ul>{flow.bringInWhen.map(item => <li key={item}>{item}</li>)}</ul></article></div><div className="flow-handoff"><div><p className="kicker">What next?</p><h2>Want a proper check?</h2><p>Send the symptom to Mustshine and we’ll tell you what to bring or ask for a quote.</p></div><a className="primary-button" href={whatsappHref}>Ask for a quote <span aria-hidden="true">↗</span></a></div>
      </>}
      <button className="text-link flow-reset" onClick={() => { setStep('context'); setUrgent(false) }}>← Start this check again</button>
    </section>}
    <p className="flow-disclaimer">This guide explains likely causes and safe next steps. It is not a confirmed diagnosis.</p>
    <Link className="back-link" href="/repairs">← Choose another problem</Link>
  </>
}
