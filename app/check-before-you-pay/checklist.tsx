'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { PhoneCheckStep, phoneCheckSteps } from '../../lib/phone-check'

type Answer = 'pass' | 'fail' | 'unsure'
type Answers = Record<string, Answer>

function Recommendation({ answers, restart }: { answers: Answers; restart: () => void }) {
  const failed = Object.values(answers).includes('fail')
  const unsure = Object.values(answers).includes('unsure')
  const result = failed ? 'walk' : unsure ? 'questions' : 'go'
  const whatsappText = failed
    ? 'Hi Mustshine, I checked a used iPhone and found some problems. I want to ask questions before paying.'
    : unsure
      ? 'Hi Mustshine, I am checking a used iPhone and could not confirm everything. Can you help me with the questions?'
      : 'Hi Mustshine, I checked a used iPhone and want to confirm a few things before paying.'
  const content = result === 'walk'
    ? { label: 'Walk away for now', title: 'Do not rush the payment.', body: 'At least one important check raised a concern. Ask the seller to resolve it and show you the result, or walk away.' }
    : result === 'questions'
      ? { label: 'Ask more questions', title: 'You need a clearer answer first.', body: 'You could not confirm every check. Ask the seller for the missing information, or send the details to Mustshine before paying.' }
      : { label: 'Go ahead carefully', title: 'The basic checks look good.', body: 'These checks passed, but they are not a warranty. Confirm the price, accessories, return terms and the phone’s condition before handing over money.' }

  return <section className={`check-result result-${result}`} aria-live="polite"><p className="kicker">Your result</p><span className="result-label">{content.label}</span><h2>{content.title}</h2><p>{content.body}</p><div className="result-actions"><a className="primary-button" href={`https://wa.me/2348066025051?text=${encodeURIComponent(whatsappText)}`}>Ask Mustshine <span aria-hidden="true">↗</span></a><button className="secondary-button" onClick={restart}>Run the check again <span aria-hidden="true">↻</span></button></div><div className="answer-summary">{phoneCheckSteps.map(step => <span key={step.id} className={answers[step.id]}>{step.title}: {answers[step.id] === 'pass' ? 'Pass' : answers[step.id] === 'fail' ? 'Concern' : 'Unclear'}</span>)}</div></section>
}

function Step({ step, answer, choose }: { step: PhoneCheckStep; answer?: Answer; choose: (answer: Answer) => void }) {
  return <section className="check-step"><p className="kicker">{step.eyebrow}</p><h2>{step.title}</h2><p className="check-prompt">{step.prompt}</p><div className="check-how"><strong>How to check</strong><ol>{step.how.map(item => <li key={item}>{item}</li>)}</ol></div><div className="answer-buttons" role="group" aria-label={`Answer for ${step.title}`}><button className={answer === 'pass' ? 'answer-button selected pass' : 'answer-button pass'} onClick={() => choose('pass')}><strong>{step.passLabel}</strong><span>Pass</span></button><button className={answer === 'fail' ? 'answer-button selected fail' : 'answer-button fail'} onClick={() => choose('fail')}><strong>{step.failLabel}</strong><span>Concern</span></button><button className={answer === 'unsure' ? 'answer-button selected unsure' : 'answer-button unsure'} onClick={() => choose('unsure')}><strong>{step.unsureLabel}</strong><span>Unclear</span></button></div></section>
}

export default function PhoneChecklist() {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [complete, setComplete] = useState(false)
  const step = phoneCheckSteps[index]
  const answeredCount = Object.keys(answers).length
  const progress = useMemo(() => Math.round((answeredCount / phoneCheckSteps.length) * 100), [answeredCount])

  function choose(answer: Answer) {
    const next = { ...answers, [step.id]: answer }
    setAnswers(next)
    if (index === phoneCheckSteps.length - 1) setComplete(true)
    else setIndex(index + 1)
  }

  function restart() {
    setIndex(0)
    setAnswers({})
    setComplete(false)
  }

  if (complete) return <Recommendation answers={answers} restart={restart} />
  return <>
    <div className="check-progress" aria-label={`Step ${index + 1} of ${phoneCheckSteps.length}`}><div><span>Check {index + 1} of {phoneCheckSteps.length}</span><span>{progress}% complete</span></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div></div>
    <Step key={step.id} step={step} answer={answers[step.id]} choose={choose} />
    <div className="check-note"><strong>Buying from any seller?</strong><span>This check works whether the phone is from a shop, a friend or an online seller. Never share your Apple Account password with anyone.</span></div>
    <Link className="back-link" href="/">← Back home</Link>
  </>
}
