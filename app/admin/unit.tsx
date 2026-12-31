'use client'

import { ChangeEvent, FormEvent, MouseEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { DeviceCard } from '../devices/catalog-browser'
import { db } from '../../lib/supabase'
import { formatPrice, PublicUnit } from '../../lib/catalog'
import {
  COMMON_ATTRIBUTES,
  COMMON_DEFECTS,
  CONDITION_GRADES,
  conditionGradeToLegacyEnum,
  FIXED_EXCEPTION_PRICE_NAIRA,
  formatBatteryHealth,
  isFixedPriceExceptionEligible,
  MIN_ORDINARY_MARKUP_NAIRA,
  NETWORK_STATUS_OPTIONS,
  normalizeTextList,
  SIM_CONFIG_OPTIONS,
  splitEntryText,
  toggleListValue,
} from '../../lib/inventory-options'

type ImageRow = {
  id: string
  path: string
  view: string
  sort: number
  is_primary: boolean
  description: string | null
  source_name: string | null
  source_url: string | null
  licence_note: string | null
  url: string | null
}

type MarkRow = {
  id: string
  media_id: string | null
  x: number
  y: number
  kind: string
  severity: number
  note: string | null
}

type FormState = {
  brand: string
  name: string
  category: string
  conditionGrade: string
  storage: string
  colour: string
  ram: string
  variant: string
  simConfig: string
  networkStatus: string
  description: string
  attributes: string[]
  customAttributes: string
  issues: string[]
  customIssues: string
  base: string
  markup: string
  fixed: boolean
  battery: string
  parts: string
  faceId: string
  identifier: string
  adminNote: string
}

const ATTR_PRESETS = COMMON_ATTRIBUTES.filter(
  attr => !['Physical SIM', 'eSIM', 'Physical SIM + eSIM'].includes(attr),
)

export default function Unit({ id, uid, back }: { id: string; uid: string; back: () => void }) {
  const [row, setRow] = useState<any>(null)
  const [form, setForm] = useState<FormState | null>(null)
  const [images, setImages] = useState<ImageRow[]>([])
  const [marks, setMarks] = useState<MarkRow[]>([])

  // Photo upload controls
  const [view, setView] = useState('front')
  const [imageDescription, setImageDescription] = useState('')
  const [imageSourceName, setImageSourceName] = useState('')
  const [imageSourceUrl, setImageSourceUrl] = useState('')
  const [imageLicence, setImageLicence] = useState('')

  // Damage mark controls (preserved from original workflow)
  const [markKind, setMarkKind] = useState('scratch')
  const [markSeverity, setMarkSeverity] = useState(1)
  const [markNote, setMarkNote] = useState('')

  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)

  const load = useCallback(async () => {
    const result = await db.from('units').select('*,models(brand,name,category)').eq('id', id).single()
    if (result.error || !result.data) {
      setMessage(result.error?.message ?? 'Device not found.')
      return
    }
    const unit: any = result.data
    const model = Array.isArray(unit.models) ? unit.models[0] : unit.models
    const unitAttrs = normalizeTextList(unit.attributes)
    const unitIssues = normalizeTextList(unit.issues)
    const presetAttrLower = new Set(ATTR_PRESETS.map(a => a.toLowerCase()))
    const presetDefectLower = new Set(COMMON_DEFECTS.map(d => d.toLowerCase()))
    const testFaceId = unit.test_results && typeof unit.test_results === 'object' && !Array.isArray(unit.test_results)
      ? String((unit.test_results as Record<string, unknown>).face_id ?? '')
      : ''

    // Map legacy condition if condition_grade wasn't set yet
    let initialGrade = unit.condition_grade ?? ''
    if (!initialGrade && unit.condition) {
      const normalized = String(unit.condition).toLowerCase().replace(/_/g, ' ')
      if (normalized === 'brand new' || normalized === 'new') initialGrade = 'New'
      else if (normalized === 'open box') initialGrade = 'Open Box'
      else if (normalized === 'nigerian used') initialGrade = 'Nigerian Used'
    }

    setRow(unit)
    setForm({
      brand: model?.brand ?? '',
      name: model?.name ?? '',
      category: model?.category ?? 'phone',
      conditionGrade: initialGrade,
      storage: unit.storage ?? '',
      colour: unit.colour ?? '',
      ram: unit.ram ?? '',
      variant: unit.variant ?? '',
      simConfig: unit.sim_config ?? '',
      networkStatus: unit.network_status ?? '',
      description: unit.description ?? '',
      attributes: unitAttrs.filter(a => presetAttrLower.has(a.toLowerCase())),
      customAttributes: unitAttrs.filter(a => !presetAttrLower.has(a.toLowerCase())).join('\n'),
      issues: unitIssues.filter(d => presetDefectLower.has(d.toLowerCase())),
      customIssues: unitIssues.filter(d => !presetDefectLower.has(d.toLowerCase())).join('\n'),
      base: unit.base_price_naira == null ? '' : String(unit.base_price_naira),
      markup: String(unit.markup_naira ?? MIN_ORDINARY_MARKUP_NAIRA),
      fixed: Boolean(unit.fixed_price_exception),
      battery: unit.battery_health == null ? '' : String(unit.battery_health),
      parts: unit.parts_history ?? '',
      faceId: testFaceId,
      identifier: unit.device_identifier ?? '',
      adminNote: unit.admin_note ?? '',
    })

    const media = await db.from('unit_media').select('*').eq('unit_id', id).order('sort')
    if (media.error) {
      setMessage(media.error.message)
      return
    }
    const items: any[] = media.data ?? []
    const signed = items.length
      ? (await db.storage.from('unit-media').createSignedUrls(items.map(item => item.path), 3600)).data ?? []
      : []
    setImages(items.map(item => ({
      ...item,
      url: signed.find(value => value.path === item.path)?.signedUrl ?? null,
    })))

    const marksResult = await db.from('unit_marks').select('id,media_id,x,y,kind,severity,note').eq('unit_id', id)
    if (!marksResult.error) {
      setMarks((marksResult.data ?? []) as MarkRow[])
    }
  }, [id])

  useEffect(() => {
    void load()
  }, [load])

  const combinedAttributes = useMemo(
    () => (form ? normalizeTextList([...form.attributes, ...splitEntryText(form.customAttributes)]) : []),
    [form],
  )
  const combinedIssues = useMemo(
    () => (form ? normalizeTextList([...form.issues, ...splitEntryText(form.customIssues)]) : []),
    [form],
  )

  const pricingError = useMemo(() => {
    if (!form || !row) return null
    if (form.fixed) {
      if (!isFixedPriceExceptionEligible(form.brand, form.name, form.storage, combinedAttributes)) {
        return 'The fixed-price exception is only valid for Apple iPhone 12 Pro 128GB with the IDM attribute.'
      }
      return null
    }
    if (!form.base && row.fixed_price_exception) {
      return 'Removing the fixed-price exception requires a base price and markup of at least ₦50,000.'
    }
    if (form.base) {
      const base = Number(form.base)
      const markup = Number(form.markup)
      if (!Number.isInteger(base) || base <= 0) return 'Base price must be a positive whole number.'
      if (!Number.isInteger(markup) || markup < MIN_ORDINARY_MARKUP_NAIRA) {
        return 'Ordinary markup must be at least ₦50,000.'
      }
    }
    return null
  }, [combinedAttributes, form, row])

  const calculatedPrice = useMemo(() => {
    if (!form || !row) return null
    if (form.fixed) return FIXED_EXCEPTION_PRICE_NAIRA
    if (form.base) {
      const base = Number(form.base)
      const markup = Number(form.markup)
      if (Number.isInteger(base) && base > 0 && Number.isInteger(markup) && markup >= MIN_ORDINARY_MARKUP_NAIRA) {
        return base + markup
      }
      return null
    }
    return row.price_naira ?? null
  }, [form, row])

  const edit = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm(current => (current ? { ...current, [key]: value } : current))

  const preview = useMemo<PublicUnit | null>(() => {
    if (!form || !row) return null
    const existingTests = row.test_results && typeof row.test_results === 'object' && !Array.isArray(row.test_results)
      ? { ...(row.test_results as Record<string, unknown>) }
      : {}
    if (form.faceId) existingTests.face_id = form.faceId
    else delete existingTests.face_id

    return {
      id: row.id,
      ref: row.ref,
      condition: conditionGradeToLegacyEnum(form.conditionGrade) ?? row.condition ?? null,
      condition_grade: form.conditionGrade || null,
      status: row.status,
      price_naira: calculatedPrice,
      storage: form.storage || null,
      colour: form.colour || null,
      sim_config: form.simConfig || null,
      network_status: form.networkStatus || null,
      battery_health: formatBatteryHealth(form.battery),
      description: form.description || null,
      variant: form.variant || null,
      ram: form.ram || null,
      attributes: combinedAttributes,
      issues: combinedIssues,
      parts_history: form.parts || null,
      test_results: existingTests,
      checked_at: row.checked_at,
      updated_at: row.updated_at,
      model: { brand: form.brand, name: form.name, category: form.category },
      media: [...images]
        .sort((a, b) => Number(Boolean(b.is_primary)) - Number(Boolean(a.is_primary)) || a.sort - b.sort)
        .map(image => ({ ...image })),
      marks: marks.map(m => ({ ...m, closeup_id: null })),
    }
  }, [calculatedPrice, combinedAttributes, combinedIssues, form, images, marks, row])

  const publishBlockers = useMemo(() => {
    if (!form || !row) return ['Loading device']
    const blockers: string[] = []
    if (!form.brand.trim() || !form.name.trim()) blockers.push('Brand and model')
    if (!form.conditionGrade) blockers.push('Confirmed condition')
    if (!calculatedPrice || calculatedPrice <= 0) blockers.push('Selling price')
    if (pricingError) blockers.push('Valid pricing')
    if (images.length === 0) blockers.push('At least one photograph')
    if (row.status !== 'available') blockers.push('Status must be Available')
    return blockers
  }, [calculatedPrice, form, images.length, pricingError, row])

  async function save(event?: FormEvent): Promise<boolean> {
    event?.preventDefault()
    if (!form || !row) return false
    if (pricingError) {
      setMessage(pricingError)
      return false
    }
    setBusy(true)
    try {
      const model = await db
        .from('models')
        .upsert({ brand: form.brand.trim(), name: form.name.trim(), category: form.category }, { onConflict: 'brand,name' })
        .select('id')
        .single()
      if (model.error) throw model.error

      const existingTests = row.test_results && typeof row.test_results === 'object' && !Array.isArray(row.test_results)
        ? { ...(row.test_results as Record<string, unknown>) }
        : {}
      if (form.faceId) existingTests.face_id = form.faceId
      else delete existingTests.face_id

      const base = form.base ? Number(form.base) : null
      const markup = form.base ? Number(form.markup) : MIN_ORDINARY_MARKUP_NAIRA

      const update = await db.from('units').update({
        model_id: model.data.id,
        condition: conditionGradeToLegacyEnum(form.conditionGrade),
        condition_grade: form.conditionGrade || null,
        storage: form.storage.trim() || null,
        colour: form.colour.trim() || null,
        ram: form.ram.trim() || null,
        variant: form.variant.trim() || null,
        sim_config: form.simConfig || null,
        network_status: form.networkStatus || null,
        description: form.description.trim() || null,
        attributes: combinedAttributes,
        issues: combinedIssues,
        base_price_naira: form.fixed ? null : base,
        markup_naira: form.fixed ? 0 : markup,
        fixed_price_exception: form.fixed,
        battery_health: form.battery.trim() || null,
        parts_history: form.parts.trim() || null,
        test_results: existingTests,
        device_identifier: form.identifier.trim() || null,
        admin_note: form.adminNote.trim() || null,
      }).eq('id', id)

      if (update.error) throw update.error
      setMessage('Device changes saved.')
      await load()
      return true
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save device.')
      return false
    } finally {
      setBusy(false)
    }
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!files.length) return
    if (files.some(file => !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))) {
      setMessage('Use JPEG, PNG or WebP photographs.')
      return
    }
    setUploading(true)
    try {
      let sortIndex = images.length
      const hasExistingPrimary = images.some(img => img.is_primary)
      for (const file of files) {
        const image = await createImageBitmap(file)
        const scale = Math.min(1, 1800 / Math.max(image.width, image.height))
        const canvas = Object.assign(document.createElement('canvas'), {
          width: Math.round(image.width * scale),
          height: Math.round(image.height * scale),
        })
        canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
        image.close()
        const blob = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob(value => (value ? resolve(value) : reject(new Error('Image optimisation failed.'))), 'image/jpeg', 0.88),
        )
        const path = `${id}/${crypto.randomUUID()}.jpg`
        const stored = await db.storage.from('unit-media').upload(path, blob, { contentType: 'image/jpeg' })
        if (stored.error) throw stored.error
        const saved = await db.from('unit_media').insert({
          unit_id: id,
          path,
          view,
          sort: sortIndex,
          is_primary: !hasExistingPrimary && sortIndex === images.length,
          description: imageDescription.trim() || file.name,
          source_name: imageSourceName.trim() || null,
          source_url: imageSourceUrl.trim() || null,
          licence_note: imageLicence.trim() || null,
        })
        if (saved.error) throw saved.error
        sortIndex++
      }
      setImageDescription('')
      setMessage('Images uploaded. Review them, choose a primary image, and confirm the order.')
      await load()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Image upload failed.')
    } finally {
      setUploading(false)
    }
  }

  async function setPrimary(image: ImageRow) {
    // Clear existing primaries first, then set the selected image as primary
    const clear = await db.from('unit_media').update({ is_primary: false }).eq('unit_id', id).neq('id', image.id)
    if (clear.error) {
      setMessage(clear.error.message)
      return
    }
    const set = await db.from('unit_media').update({ is_primary: true }).eq('id', image.id)
    if (set.error) {
      setMessage(set.error.message)
      return
    }
    setMessage('Primary photograph updated.')
    await load()
  }

  async function reorder(index: number, direction: -1 | 1) {
    const ordered = [...images]
    const next = index + direction
    if (next < 0 || next >= ordered.length) return
    ;[ordered[index], ordered[next]] = [ordered[next], ordered[index]]
    for (let position = 0; position < ordered.length; position++) {
      const result = await db.from('unit_media').update({ sort: position }).eq('id', ordered[position].id)
      if (result.error) {
        setMessage(result.error.message)
        return
      }
    }
    setMessage('Photo order updated.')
    await load()
  }

  async function deleteImage(image: ImageRow) {
    if (!window.confirm('Remove this photograph?')) return
    const result = await db.from('unit_media').delete().eq('id', image.id)
    if (result.error) {
      setMessage(result.error.message)
      return
    }
    await db.storage.from('unit-media').remove([image.path])
    setMessage('Photograph removed.')
    await load()
  }

  async function addMark(event: MouseEvent<HTMLImageElement>, mediaId: string) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    const { error } = await db.from('unit_marks').insert({
      unit_id: id,
      media_id: mediaId,
      x,
      y,
      kind: markKind,
      severity: markSeverity,
      note: markNote.trim() || null,
    })
    if (error) {
      setMessage(error.message)
      return
    }
    setMarkNote('')
    setMessage('Condition mark added.')
    await load()
  }

  async function removeMark(markId: string) {
    const { error } = await db.from('unit_marks').delete().eq('id', markId)
    if (error) setMessage(error.message)
    else await load()
  }

  async function publish() {
    if (publishBlockers.length > 0) {
      setMessage(`Cannot publish yet. Complete: ${publishBlockers.join(', ')}.`)
      return
    }
    if (!(await save())) return
    const result = await db
      .from('units')
      .update({
        publication_status: 'published',
        status: 'available',
        checked_at: new Date().toISOString().slice(0, 10),
        checked_by: uid,
      })
      .eq('id', id)
    if (result.error) setMessage(result.error.message)
    else {
      setMessage('Device published to the customer Devices page.')
      await load()
    }
  }

  async function unpublish() {
    const result = await db.from('units').update({ publication_status: 'unpublished' }).eq('id', id)
    if (result.error) setMessage(result.error.message)
    else {
      setMessage('Device unpublished and removed from customer view.')
      await load()
    }
  }

  async function markSold() {
    if (!window.confirm('Mark this device as sold? It will be removed from customer purchase results immediately.')) return
    const result = await db.from('units').update({ status: 'sold', publication_status: 'unpublished' }).eq('id', id)
    if (result.error) setMessage(result.error.message)
    else {
      setMessage('Device marked as sold.')
      await load()
    }
  }

  async function setAvailability(status: 'available' | 'archived') {
    const result = await db
      .from('units')
      .update({ status, publication_status: status === 'available' ? 'draft' : 'unpublished' })
      .eq('id', id)
    if (result.error) setMessage(result.error.message)
    else {
      setMessage(status === 'available' ? 'Marked available as a draft. Review before publishing.' : 'Device archived.')
      await load()
    }
  }

  async function removeDevice() {
    if (!window.confirm('Permanently delete this device and all of its records?')) return
    const privateRows = await db.from('unit_private').delete().eq('unit_id', id)
    if (privateRows.error) { setMessage(privateRows.error.message); return }
    const markRows = await db.from('unit_marks').delete().eq('unit_id', id)
    if (markRows.error) { setMessage(markRows.error.message); return }
    const mediaRows = await db.from('unit_media').delete().eq('unit_id', id)
    if (mediaRows.error) { setMessage(mediaRows.error.message); return }
    const unitDelete = await db.from('units').delete().eq('id', id)
    if (unitDelete.error) { setMessage(unitDelete.error.message); return }
    if (images.length) {
      await db.storage.from('unit-media').remove(images.map(image => image.path))
    }
    back()
  }

  if (!form || !row) {
    return (
      <main className="admin-screen">
        <p className="admin-loading">{message || 'Loading device…'}</p>
      </main>
    )
  }

  const statusBadge = row.status === 'sold' ? 'Sold' : row.status === 'archived' ? 'Archived' : row.publication_status

  return (
    <main className="admin-screen admin-editor">
      <button type="button" className="secondary-button" onClick={back}>← All devices</button>

      <header className="admin-editor-head">
        <div>
          <p className="kicker">DEVICE / {row.ref} · <span className={`admin-status ${statusBadge.toLowerCase()}`}>{statusBadge}</span></p>
          <h1>{form.brand} {form.name}</h1>
          {publishBlockers.length > 0 && row.publication_status !== 'published' && (
            <p className="admin-blockers">Required before publishing: {publishBlockers.join(' · ')}</p>
          )}
        </div>
        <div className="admin-actions">
          <button type="button" onClick={() => void save()} disabled={busy}>Save</button>
          {row.publication_status === 'published' ? (
            <button type="button" className="secondary-button" onClick={() => void unpublish()}>Unpublish</button>
          ) : (
            <button type="button" onClick={() => void publish()} disabled={busy || publishBlockers.length > 0}>
              Publish
            </button>
          )}
          {row.status !== 'sold' && (
            <button type="button" className="secondary-button" onClick={() => void markSold()}>Mark sold</button>
          )}
          {row.status !== 'available' && (
            <button type="button" className="secondary-button" onClick={() => void setAvailability('available')}>Mark available</button>
          )}
          {row.status !== 'archived' && (
            <button type="button" className="secondary-button" onClick={() => void setAvailability('archived')}>Archive</button>
          )}
          <button type="button" className="danger-button" onClick={() => void removeDevice()}>Delete</button>
        </div>
      </header>

      {message && <p className="admin-toast" role="status">{message}</p>}

      <div className="admin-editor-layout">
        <section className="admin-editor-main">
          <form className="admin-device-form" onSubmit={save}>
            <fieldset>
              <legend>Device identity</legend>
              <div className="admin-form-grid">
                <label>Brand<input value={form.brand} onChange={e => edit('brand', e.target.value)} /></label>
                <label>Model<input value={form.name} onChange={e => edit('name', e.target.value)} /></label>
                <label>Type<input value={form.category} onChange={e => edit('category', e.target.value)} /></label>
                <label>
                  Condition
                  <select value={form.conditionGrade} onChange={e => edit('conditionGrade', e.target.value)}>
                    <option value="">Not yet confirmed</option>
                    {CONDITION_GRADES.map(grade => (
                      <option key={grade} value={grade}>{grade}</option>
                    ))}
                  </select>
                </label>
                <label>Storage<input value={form.storage} onChange={e => edit('storage', e.target.value)} /></label>
                <label>Colour<input value={form.colour} onChange={e => edit('colour', e.target.value)} placeholder="Confirm before publishing" /></label>
                <label>RAM<input value={form.ram} onChange={e => edit('ram', e.target.value)} /></label>
                <label>Variant<input value={form.variant} onChange={e => edit('variant', e.target.value)} /></label>
                <label className="admin-wide">Customer description<textarea rows={3} value={form.description} onChange={e => edit('description', e.target.value)} /></label>
              </div>
            </fieldset>

            <fieldset>
              <legend>SIM &amp; network status</legend>
              <div className="admin-form-grid">
                <label>
                  SIM configuration
                  <select value={form.simConfig} onChange={e => edit('simConfig', e.target.value)}>
                    <option value="">Not recorded</option>
                    {SIM_CONFIG_OPTIONS.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Network status
                  <select value={form.networkStatus} onChange={e => edit('networkStatus', e.target.value)}>
                    <option value="">Not recorded</option>
                    {NETWORK_STATUS_OPTIONS.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </label>
              </div>
            </fieldset>

            <fieldset>
              <legend>Attributes</legend>
              <div className="admin-pill-grid">
                {ATTR_PRESETS.map(attr => (
                  <label className="admin-pill-check" key={attr}>
                    <input
                      type="checkbox"
                      checked={form.attributes.includes(attr)}
                      onChange={() => edit('attributes', toggleListValue(form.attributes, attr))}
                    />
                    <span>{attr}</span>
                  </label>
                ))}
              </div>
              <label>
                Custom attributes (one per line)
                <textarea rows={2} value={form.customAttributes} onChange={e => edit('customAttributes', e.target.value)} />
              </label>
            </fieldset>

            <fieldset>
              <legend>Defects &amp; limitations</legend>
              <p>Keep defects separate from condition and network status. Every defect appears prominently on the customer card.</p>
              <div className="admin-pill-grid">
                {COMMON_DEFECTS.map(defect => (
                  <label className="admin-pill-check" key={defect}>
                    <input
                      type="checkbox"
                      checked={form.issues.includes(defect)}
                      onChange={() => edit('issues', toggleListValue(form.issues, defect))}
                    />
                    <span>{defect}</span>
                  </label>
                ))}
              </div>
              <label>
                Other defects (one per line)
                <textarea rows={2} value={form.customIssues} onChange={e => edit('customIssues', e.target.value)} />
              </label>
            </fieldset>

            <fieldset>
              <legend>Recorded details &amp; private notes</legend>
              <div className="admin-form-grid">
                <label>Battery health<input value={form.battery} onChange={e => edit('battery', e.target.value)} placeholder="e.g. 92" /></label>
                <label>Parts history<input value={form.parts} onChange={e => edit('parts', e.target.value)} /></label>
                <label>
                  Face ID test
                  <select value={form.faceId} onChange={e => edit('faceId', e.target.value)}>
                    <option value="">Not recorded</option>
                    <option value="pass">Face ID works</option>
                    <option value="fail">Face ID not working</option>
                  </select>
                </label>
                <label>Device identifier (private)<input value={form.identifier} onChange={e => edit('identifier', e.target.value)} placeholder="e.g. BH99" /></label>
                <label className="admin-wide">Private administrator note<input value={form.adminNote} onChange={e => edit('adminNote', e.target.value)} /></label>
              </div>
            </fieldset>

            <fieldset>
              <legend>Pricing (server-enforced)</legend>
              <label className="admin-check">
                <input type="checkbox" checked={form.fixed} onChange={e => edit('fixed', e.target.checked)} />
                <span>iPhone 12 Pro 128GB IDM fixed price: ₦300,000 exact</span>
              </label>
              <div className="admin-form-grid">
                <label>
                  Base price (₦)
                  <input type="number" min="1" step="1" value={form.base} disabled={form.fixed} onChange={e => edit('base', e.target.value)} />
                </label>
                <label>
                  Markup (₦, min 50,000)
                  <input type="number" min={MIN_ORDINARY_MARKUP_NAIRA} step="1000" value={form.markup} disabled={form.fixed} onChange={e => edit('markup', e.target.value)} />
                </label>
              </div>
              <div className="admin-price-calc">
                <span>
                  Base: {form.fixed ? 'Fixed exception (no markup)' : form.base ? formatPrice(Number(form.base)) : 'not set'}
                </span>
                <strong>Customer price: {calculatedPrice ? formatPrice(calculatedPrice) : 'not set'}</strong>
                {pricingError && <small className="admin-inline-error">{pricingError}</small>}
              </div>
            </fieldset>
          </form>

          <section className="admin-images">
            <h2>Device photographs &amp; condition marks</h2>
            <div className="admin-image-controls">
              <label>
                Photo view
                <select value={view} onChange={e => setView(e.target.value)}>
                  {['front', 'back', 'left', 'right', 'top', 'bottom', 'closeup'].map(item => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label>
                Image description
                <input value={imageDescription} onChange={e => setImageDescription(e.target.value)} placeholder="Front view of this exact unit" />
              </label>
            </div>
            <div className="admin-image-source">
              <label>Source or library<input value={imageSourceName} onChange={e => setImageSourceName(e.target.value)} placeholder="Owner photo / verified source" /></label>
              <label>Source URL<input type="url" value={imageSourceUrl} onChange={e => setImageSourceUrl(e.target.value)} placeholder="https://…" /></label>
              <label className="admin-wide">Licence or permission note<input value={imageLicence} onChange={e => setImageLicence(e.target.value)} placeholder="Owner supplied / licence details" /></label>
            </div>
            <label className="admin-upload">
              {uploading ? 'Uploading…' : 'Upload JPEG, PNG or WebP photographs'}
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading} onChange={upload} />
            </label>
            <p>Uploads are resized to 1,800 px max and stored as JPEG in Supabase Storage. Keep authentic used-device photos instead of replacing them with pristine stock images.</p>

            {images.length > 0 && (
              <div className="admin-mark-tools">
                <strong>Optional: tap any photo below to pin a cosmetic mark</strong>
                <div className="admin-mark-row">
                  <select value={markKind} onChange={e => setMarkKind(e.target.value)}>
                    {['scratch', 'dent', 'crack', 'wear', 'other'].map(k => <option key={k} value={k}>{k}</option>)}
                  </select>
                  <select value={markSeverity} onChange={e => setMarkSeverity(Number(e.target.value))}>
                    <option value={1}>Light</option>
                    <option value={2}>Noticeable</option>
                    <option value={3}>Heavy</option>
                  </select>
                  <input value={markNote} onChange={e => setMarkNote(e.target.value)} placeholder="Mark note (e.g. light scuff near corner)" />
                </div>
              </div>
            )}

            {images.map((image, index) => (
              <article className="admin-image-row" key={image.id}>
                <div className="photo">
                  {image.url ? (
                    <img src={image.url} alt={image.description || image.view} onClick={e => void addMark(e, image.id)} />
                  ) : (
                    <span>Preview unavailable</span>
                  )}
                  {marks.filter(m => m.media_id === image.id).map(m => (
                    <button
                      type="button"
                      key={m.id}
                      className="dot"
                      style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%` }}
                      title={`Remove ${m.kind}: ${m.note ?? ''}`}
                      aria-label={`Remove ${m.kind} mark`}
                      onClick={() => void removeMark(m.id)}
                    />
                  ))}
                </div>
                <div>
                  <strong>{image.view}{image.is_primary ? ' · Primary' : ''}</strong>
                  <small>{image.description || 'No description'}</small>
                  {(image.source_name || image.licence_note) && (
                    <small>{[image.source_name, image.licence_note].filter(Boolean).join(' · ')}</small>
                  )}
                  <button type="button" className="secondary-button" onClick={() => void setPrimary(image)} disabled={image.is_primary}>
                    {image.is_primary ? 'Primary image' : 'Make primary'}
                  </button>
                  <button type="button" className="secondary-button" onClick={() => void reorder(index, -1)} disabled={index === 0}>
                    Move up
                  </button>
                  <button type="button" className="secondary-button" onClick={() => void reorder(index, 1)} disabled={index === images.length - 1}>
                    Move down
                  </button>
                  <button type="button" className="danger-button" onClick={() => void deleteImage(image)}>
                    Remove image
                  </button>
                </div>
              </article>
            ))}
          </section>
        </section>

        <aside className="admin-preview">
          <p className="admin-index">LIVE CUSTOMER CARD PREVIEW</p>
          <p>Uses the exact same product card component customers see on /devices. Internal base price, markup, and admin notes are never shown.</p>
          {preview && <DeviceCard unit={preview} preview />}
        </aside>
      </div>
    </main>
  )
}
