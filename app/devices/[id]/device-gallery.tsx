'use client'

import { useState } from 'react'
import type { PublicMedia } from '../../../lib/catalog'

export default function DeviceGallery({
  media,
  modelLabel,
}: {
  media: PublicMedia[]
  modelLabel: string
}) {
  const usable = media.filter(item => Boolean(item.url))
  const defaultIndex = Math.max(0, usable.findIndex(item => item.is_primary))
  const [activeIndex, setActiveIndex] = useState(defaultIndex)
  const active = usable[activeIndex] ?? usable[0]

  if (!active) {
    return (
      <div className="detail-gallery">
        <div className="detail-main-photo">
          <div className="device-photo-empty">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="6.5" y="2.8" width="11" height="18.4" rx="2.2" />
              <path d="M10 5.6h4M10.8 18.4h2.4" />
            </svg>
            <span>Photo coming soon</span>
          </div>
        </div>
        <p className="gallery-note">Photographs for this unit are awaiting upload. Ask on WhatsApp for live photos before paying.</p>
      </div>
    )
  }

  const label = active.description || `${modelLabel} ${active.view ?? 'detail'} view`

  return (
    <div className="detail-gallery">
      <div className="detail-main-photo">
        <img src={active.url!} alt={label} />
        {active.view && <span className="detail-view-badge">{active.view}</span>}
        {usable.length > 1 && (
          <div className="detail-gallery-nav" aria-label="Image navigation">
            <button
              type="button"
              onClick={() => setActiveIndex(i => (i - 1 + usable.length) % usable.length)}
              aria-label="Previous photograph"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex(i => (i + 1) % usable.length)}
              aria-label="Next photograph"
            >
              ›
            </button>
          </div>
        )}
      </div>

      {active.description && <p className="gallery-caption">{active.description}</p>}

      {usable.length > 1 && (
        <div className="detail-thumbs" role="tablist" aria-label="Device photographs">
          {usable.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              className={`detail-thumb-btn${index === activeIndex ? ' is-active' : ''}`}
              onClick={() => setActiveIndex(index)}
              aria-label={`View ${photo.description || photo.view || `photo ${index + 1}`}`}
            >
              <img src={photo.url!} alt={photo.description || `${modelLabel} ${photo.view ?? 'detail'} view`} />
            </button>
          ))}
        </div>
      )}

      <p className="gallery-note">Real photographs recorded for this exact unit. Any visible condition mark is listed below.</p>
    </div>
  )
}
