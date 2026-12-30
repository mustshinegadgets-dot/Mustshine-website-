'use client'

import { useEffect, useState, type CSSProperties, type PointerEvent } from 'react'
import { DeviceIllustration } from './device-illustration'
import Phone3D from './phone-3d'
import type { ShowcaseKind } from '../../lib/device-visual'

const categories: { kind: ShowcaseKind; name: string; descriptor: string; mark: string }[] = [
  { kind: 'phone', name: 'Smartphones', descriptor: 'Made for the everyday, and everything in between.', mark: '01 / 05' },
  { kind: 'laptop', name: 'Laptops', descriptor: 'Room to think, make and get things done.', mark: '02 / 05' },
  { kind: 'tablet', name: 'Tablets', descriptor: 'A little more space to see the whole picture.', mark: '03 / 05' },
  { kind: 'watch', name: 'Smartwatches', descriptor: 'Useful details, close at hand.', mark: '04 / 05' },
  { kind: 'audio', name: 'Audio', descriptor: 'A quieter place to focus, or a louder one to play.', mark: '05 / 05' },
]

export default function DeviceShowcase() {
  const [active, setActive] = useState(0)
  const [rear, setRear] = useState(false)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(true)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const item = categories[active]

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (paused || reduced) return
    const timer = window.setInterval(() => {
      setActive(value => (value + 1) % categories.length)
      setRear(false)
    }, 7200)
    return () => window.clearInterval(timer)
  }, [paused, reduced])

  function choose(index: number) {
    setActive(index)
    setRear(false)
    setPaused(true)
  }

  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType === 'touch') return
    const rect = event.currentTarget.getBoundingClientRect()
    setTilt({
      x: Math.round(((event.clientY - rect.top) / rect.height - 0.5) * -9),
      y: Math.round(((event.clientX - rect.left) / rect.width - 0.5) * 12),
    })
  }

  const productStyle = { '--device-tilt-x': `${tilt.x}deg`, '--device-tilt-y': `${tilt.y}deg` } as CSSProperties

  return <div className="showcase" aria-label="Musthine device showcase">
    <div className="showcase-topline"><span>THE MUSTHINE DEVICE SHOWCASE</span><span>FORM / FUNCTION / EVERYDAY</span></div>
    <div className={`showcase-stage showcase-stage-${item.kind}`} onPointerMove={pointerMove} onPointerLeave={() => setTilt({ x: 0, y: 0 })}>
      <div className="showcase-stage-grid" aria-hidden="true" />
      <div className="showcase-stage-index" aria-hidden="true">{item.mark}</div>
      <div className="showcase-device-shadow" aria-hidden="true" />
      <div className={`showcase-device showcase-device-${item.kind}`} style={productStyle} key={item.kind}>
        {item.kind === 'phone' ? <Phone3D view={rear ? 'rear' : 'front'} label="Three-dimensional generic smartphone product model. Drag to rotate the phone." fallback={<DeviceIllustration kind="phone" view={rear ? 'rear' : 'front'} label="Smartphone product illustration" />} /> : <DeviceIllustration kind={item.kind} label={`Original illustrative ${item.name.toLowerCase()} product form`} />}
      </div>
      <div className="showcase-caption"><span>EXPLORE THE RANGE</span><strong>{item.name}</strong><p>{item.descriptor}</p></div>
      {item.kind === 'phone' && <button className="showcase-turn" type="button" onClick={() => setRear(value => !value)} aria-label={`Show phone ${rear ? 'front' : 'rear'} view`}><span aria-hidden="true">↻</span> {rear ? 'Front view' : 'Rear view'}</button>}
      <span className="showcase-side-note" aria-hidden="true">MUSTHINE / IKEJA</span>
    </div>
    <div className="showcase-controls">
      <div className="showcase-categories" role="group" aria-label="Device categories">
        {categories.map((category, index) => <button key={category.kind} type="button" aria-pressed={active === index} className={active === index ? 'showcase-tab is-active' : 'showcase-tab'} onClick={() => choose(index)}>{category.name}</button>)}
      </div>
      <button className="showcase-play" type="button" disabled={reduced} aria-pressed={paused} onClick={() => setPaused(value => !value)}>{reduced ? 'Motion reduced' : paused ? 'Play showcase' : 'Pause showcase'} <span aria-hidden="true">{paused || reduced ? '▶' : 'Ⅱ'}</span></button>
    </div>
  </div>
}
