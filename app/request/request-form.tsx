'use client'

import { FormEvent } from 'react'
import { whatsappLink } from '../../lib/contact'

export default function RequestForm() {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const product = String(form.get('product') ?? '').trim()
    const model = String(form.get('model') ?? '').trim()
    const budget = String(form.get('budget') ?? '').trim()
    const link = String(form.get('link') ?? '').trim()
    const text = [
      'Hi Musthine, please check this gadget request for me.',
      `Product: ${product}`,
      model ? `Model or details: ${model}` : null,
      budget ? `Budget: ₦${budget}` : null,
      link ? `Reference link: ${link}` : null,
      'Please let me know what may be available.',
    ].filter(Boolean).join('\n')

    window.location.assign(whatsappLink(text))
  }

  return <form className="request-form" onSubmit={submit}>
    <label><span>What are you looking for?</span><input name="product" placeholder="Phone, laptop, tablet…" required maxLength={90} /></label>
    <label><span>Model or details <small>Optional</small></span><input name="model" placeholder="Model, storage, colour or other details" maxLength={140} /></label>
    <label><span>Budget in naira <small>Optional</small></span><input name="budget" type="number" inputMode="numeric" min="0" step="1000" placeholder="₦" /></label>
    <label><span>Link to the device <small>Optional</small></span><input name="link" type="url" placeholder="https://…" /></label>
    <button className="home-button home-button-dark" type="submit">Continue on WhatsApp <span aria-hidden="true">↗</span></button>
    <p className="request-privacy">Your details are copied into a message for you to review in WhatsApp. This form does not save the request on the website. Musthine will check availability; a request is not a promise of stock.</p>
  </form>
}
