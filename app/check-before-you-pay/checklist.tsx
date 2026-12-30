'use client'

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import Link from 'next/link'
import { DeviceIllustration, type PhoneView } from '../components/device-illustration'
import { phoneCheckSteps, type PhoneCheckStep } from '../../lib/phone-check'
import { whatsappLink } from '../../lib/contact'

type Answer = 'pass' | 'concern' | 'unsure'
type Answers = Record<string, Answer>
type DeviceType = 'iphone' | 'android'

const viewNames: { view: PhoneView; label: string }[] = [
  { view: 'front', label: 'Front' },
  { view: 'rear', label: 'Back' },
  { view: 'edge', label: 'Side' },
  { view: 'bottom', label: 'Bottom' },
]

function InspectionModel({ step, device }: { step: PhoneCheckStep; device: DeviceType }) {
  const [view, setView] = useState<PhoneView>(step.view)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const startX = useRef<number | null>(null)

  useEffect(() => setView(step.view), [step.id, step.view])

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
      startX.current = event.clientX
      event.currentTarget.setPointerCapture(event.pointerId)
    }
  }

  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    if (startX.current === null || event.pointerType === 'touch') return
    const bounds = event.currentTarget.getBoundingClientRect()
    setTilt({
      x: Math.round(((event.clientY - bounds.top) / bounds.height - 0.5) * -5),
      y: Math.round(((event.clientX - bounds.left) / bounds.width - 0.5) * 8),
    })
  }

  function pointerUp(event: PointerEvent<HTMLDivElement>) {
    if (startX.current === null) return
    const distance = event.clientX - startX.current
    if (Math.abs(distance) > 35) {
      const current = viewNames.findIndex(item => item.view === view)
      const direction = distance < 0 ? 1 : -1
      setView(viewNames[(current + direction + viewNames.length) % viewNames.length].view)
    }
    startX.current = null
    setTilt({ x: 0, y: 0 })
  }

  return <div className="inspection-visual">
    <div className="inspection-visual-label"><span>DEVICE VIEW</span><strong>{viewNames.find(item => item.view === view)?.label} / {step.number}</strong></div>
    <div className={`inspection-device-stage inspection-device-${step.area}`} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={() => { startX.current = null }}>
      <div className="inspection-device-grid" aria-hidden="true" />
      <div className="inspection-device-shadow" aria-hidden="true" />
      <div className="inspection-device-object" style={{ '--inspect-tilt-x': `${tilt.x}deg`, '--inspect-tilt-y': `${tilt.y}deg` } as CSSProperties}>
        <DeviceIllustration kind="phone" view={view} focus={step.area} label={`${device === 'iphone' ? 'iPhone' : 'Android phone'} ${viewNames.find(item => item.view === view)?.label.toLowerCase()} view; ${step.title.toLowerCase()} area highlighted`} />
      </div>
      <span className="inspection-focus-label">{step.area === 'software' ? 'SCREEN / SETTINGS' : `${step.area.toUpperCase()} / AREA TO CHECK`}</span>
      <span className="inspection-drag-hint">Drag to turn · or choose a view below</span>
    </div>
    <div className="inspection-view-controls" role="group" aria-label="Phone model view">
      {viewNames.map(item => <button type="button" key={item.view} aria-pressed={view === item.view} onClick={() => setView(item.view)}>{item.label}</button>)}
    </div>
    <p className="inspection-model-note">Illustrative guide only. Phone shape and menus vary by model.</p>
  </div>
}

function ResultSummary({ answers, device, onEdit, restart }: { answers: Answers; device: DeviceType; onEdit: (index: number) => void; restart: () => void }) {
  const passed = phoneCheckSteps.filter(step => answers[step.id] === 'pass')
  const concerns = phoneCheckSteps.filter(step => answers[step.id] === 'concern')
  const unclear = phoneCheckSteps.filter(step => answers[step.id] === 'unsure' || !answers[step.id])
  const state = concerns.length ? 'concerns' : unclear.length ? 'unclear' : 'complete'
  const message = `Hi Musthine, I used the ${device === 'iphone' ? 'iPhone' : 'Android'} buyer check. ${passed.length} checks looked okay, ${concerns.length} had a concern, and ${unclear.length} were unclear. Can you help me decide what to check next?`

  return <section className={`inspection-results inspection-results-${state}`} aria-live="polite">
    <p className="inspection-kicker">YOUR CHECK NOTES / 07</p>
    <h2>{state === 'concerns' ? 'Pause before paying.' : state === 'unclear' ? 'A few checks need another look.' : 'Your checks look clear so far.'}</h2>
    <p className="inspection-result-intro">This is a record of what you were able to check. It does not certify that a phone is genuine, fully working, or safe to buy.</p>
    <div className="inspection-result-groups">
      <ResultGroup title="Looked okay" steps={passed} tone="pass" onEdit={onEdit} />
      <ResultGroup title="Problems noticed" steps={concerns} tone="concern" onEdit={onEdit} />
      <ResultGroup title="Not checked or unsure" steps={unclear} tone="unsure" onEdit={onEdit} />
    </div>
    <div className="inspection-result-actions"><a className="home-button home-button-dark" href={whatsappLink(message)}>Ask Musthine about an inspection <span aria-hidden="true">↗</span></a><button className="inspection-restart" type="button" onClick={restart}>Start over</button></div>
    <p className="inspection-disclaimer">A guided buyer check is not a professional diagnostic inspection. Ask the seller to resolve concerns before you pay.</p>
  </section>
}

function ResultGroup({ title, steps, tone, onEdit }: { title: string; steps: PhoneCheckStep[]; tone: 'pass' | 'concern' | 'unsure'; onEdit: (index: number) => void }) {
  return <section className={`inspection-result-group inspection-result-${tone}`}>
    <h3><span aria-hidden="true" />{title}<small>{String(steps.length).padStart(2, '0')}</small></h3>
    {steps.length ? <ul>{steps.map(step => <li key={step.id}><button type="button" onClick={() => onEdit(phoneCheckSteps.findIndex(item => item.id === step.id))}><span>{step.number}</span>{step.title}<b aria-hidden="true">↗</b></button></li>)}</ul> : <p>Nothing recorded in this group.</p>}
  </section>
}

export default function PhoneChecklist() {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [complete, setComplete] = useState(false)
  const [device, setDevice] = useState<DeviceType>('iphone')
  const step = phoneCheckSteps[index]
  const progress = complete ? 100 : Math.round(((index + 1) / phoneCheckSteps.length) * 100)

  function answer(value: Answer) {
    setAnswers(current => ({ ...current, [step.id]: value }))
  }

  function next() {
    if (!answers[step.id]) return
    if (index === phoneCheckSteps.length - 1) setComplete(true)
    else setIndex(current => current + 1)
  }

  function previous() {
    if (complete) {
      setComplete(false)
      setIndex(phoneCheckSteps.length - 1)
      return
    }
    setIndex(current => Math.max(0, current - 1))
  }

  function restart() {
    setIndex(0)
    setAnswers({})
    setComplete(false)
  }

  if (complete) return <ResultSummary answers={answers} device={device} onEdit={stepIndex => { setIndex(stepIndex); setComplete(false) }} restart={restart} />

  return <div className="inspection-guide">
    <aside className="inspection-rail" aria-label="Inspection progress">
      <div className="inspection-progress-heading"><span>YOUR WALK-THROUGH</span><strong>{String(index + 1).padStart(2, '0')} <i>/</i> {String(phoneCheckSteps.length).padStart(2, '0')}</strong></div>
      <div className="inspection-progress-track" role="progressbar" aria-label="Phone check progress" aria-valuemin={0} aria-valuemax={phoneCheckSteps.length} aria-valuenow={index + 1}><span style={{ width: `${progress}%` }} /></div>
      <nav className="inspection-step-list" aria-label="Inspection steps">
        {phoneCheckSteps.map((item, itemIndex) => <button type="button" key={item.id} className={index === itemIndex ? 'inspection-step-link is-current' : index > itemIndex ? 'inspection-step-link is-past' : 'inspection-step-link'} aria-current={index === itemIndex ? 'step' : undefined} onClick={() => setIndex(itemIndex)}><span>{item.number}</span><strong>{item.title}</strong><i>{answers[item.id] === 'pass' ? '✓' : answers[item.id] === 'concern' ? '!' : answers[item.id] === 'unsure' ? '—' : ''}</i></button>)}
      </nav>
      <p className="inspection-rail-note">Take your time. If a check cannot be done, mark it unsure and keep going.</p>
    </aside>

    <div className="inspection-main">
      <div className="inspection-device-picker"><span>PHONE TYPE</span><div role="group" aria-label="Choose the phone type"><button type="button" aria-pressed={device === 'iphone'} onClick={() => setDevice('iphone')}>iPhone</button><button type="button" aria-pressed={device === 'android'} onClick={() => setDevice('android')}>Android</button></div></div>
      <div className="inspection-current-step">
        <div className="inspection-instructions">
          <p className="inspection-kicker">{step.eyebrow} <span>/</span> STEP {step.number}</p>
          <h2 id="inspection-step-title">{step.title}</h2>
          <p className="inspection-prompt">{step.prompt}</p>
          <div className="inspection-action"><span className="inspection-action-label">DO THIS</span><p>{step.instruction}</p></div>
          <div className="inspection-os-instructions"><span className="inspection-action-label">ON YOUR {device === 'iphone' ? 'IPHONE' : 'ANDROID'}</span><ul>{step[device].map(item => <li key={item}>{item}</li>)}</ul></div>
          <div className="inspection-answer" role="group" aria-label={`What did you find when you checked ${step.title.toLowerCase()}?`}>
            <p>What did you find?</p>
            <button type="button" aria-pressed={answers[step.id] === 'pass'} className={answers[step.id] === 'pass' ? 'is-selected answer-good' : 'answer-good'} onClick={() => answer('pass')}><span aria-hidden="true">✓</span>{step.passLabel}</button>
            <button type="button" aria-pressed={answers[step.id] === 'concern'} className={answers[step.id] === 'concern' ? 'is-selected answer-concern' : 'answer-concern'} onClick={() => answer('concern')}><span aria-hidden="true">!</span>{step.concernLabel}</button>
            <button type="button" aria-pressed={answers[step.id] === 'unsure'} className={answers[step.id] === 'unsure' ? 'is-selected answer-unsure' : 'answer-unsure'} onClick={() => answer('unsure')}><span aria-hidden="true">?</span>{step.unsureLabel}</button>
          </div>
          <div className="inspection-step-actions"><button type="button" className="inspection-prev" onClick={previous} disabled={index === 0}>← Previous</button><button type="button" className="inspection-next" onClick={next} disabled={!answers[step.id]}>{index === phoneCheckSteps.length - 1 ? 'See my notes' : 'Next check'} <span aria-hidden="true">→</span></button></div>
        </div>
        <InspectionModel step={step} device={device} />
      </div>
      <p className="inspection-guide-note">Do not enter another person’s passcode or account password. Ask the seller to complete any ownership or reset steps with you present.</p>
    </div>
  </div>
}
