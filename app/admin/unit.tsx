'use client'
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react'
import { DeviceCard } from '../devices/catalog-browser'
import { db } from '../../lib/supabase'
import type { PublicUnit } from '../../lib/catalog'

type ImageRow = { id: string; path: string; view: string; sort: number; is_primary: boolean; description: string | null; url: string | null }
type FormState = { brand: string; name: string; category: string; condition: string; storage: string; colour: string; ram: string; variant: string; description: string; attributes: string; issues: string; base: string; markup: string; fixed: boolean; battery: string; parts: string; identifier: string; adminNote: string }
const list = (value: string) => value.split(/[\n,]/).map(item => item.trim()).filter(Boolean)

export default function Unit({ id, uid: _uid, back }: { id: string; uid: string; back: () => void }) {
  const [row, setRow] = useState<any>(null)
  const [form, setForm] = useState<FormState | null>(null)
  const [images, setImages] = useState<ImageRow[]>([])
  const [view, setView] = useState('front')
  const [imageDescription, setImageDescription] = useState('')
  const [imageSourceName, setImageSourceName] = useState('')
  const [imageSourceUrl, setImageSourceUrl] = useState('')
  const [imageLicence, setImageLicence] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)

  async function load() {
    const result = await db.from('units').select('*,models(brand,name,category)').eq('id', id).single()
    if (result.error || !result.data) { setMessage(result.error?.message ?? 'Device not found.'); return }
    const unit: any = result.data, model = Array.isArray(unit.models) ? unit.models[0] : unit.models
    setRow(unit)
    setForm({
      brand: model?.brand ?? '', name: model?.name ?? '', category: model?.category ?? 'phone',
      condition: unit.condition ?? '', storage: unit.storage ?? '', colour: unit.colour ?? '', ram: unit.ram ?? '',
      variant: unit.variant ?? '', description: unit.description ?? '', attributes: (unit.attributes ?? []).join('\n'),
      issues: (unit.issues ?? []).join('\n'), base: unit.base_price_naira == null ? '' : String(unit.base_price_naira),
      markup: String(unit.markup_naira ?? 50000), fixed: Boolean(unit.fixed_price_exception),
      battery: unit.battery_health ?? '', parts: unit.parts_history ?? '', identifier: unit.device_identifier ?? '',
      adminNote: unit.admin_note ?? '',
    })
    const media = await db.from('unit_media').select('*').eq('unit_id', id).order('sort')
    if (media.error) { setMessage(media.error.message); return }
    const items: any[] = media.data ?? []
    const signed = items.length ? (await db.storage.from('unit-media').createSignedUrls(items.map(item => item.path), 3600)).data ?? [] : []
    setImages(items.map(item => ({ ...item, url: signed.find(value => value.path === item.path)?.signedUrl ?? null })))
  }
  useEffect(() => { void load() }, [id])

  const price = useMemo(() => !form ? null : form.fixed ? 300000 : form.base ? Number(form.base) + Math.max(50000, Number(form.markup || 50000)) : null, [form])
  const edit = (key: keyof FormState, value: string | boolean) => setForm(current => current ? { ...current, [key]: value } : current)
  const preview = useMemo<PublicUnit | null>(() => form && row ? {
    id: row.id, ref: row.ref, condition: form.condition || null, status: row.status, price_naira: price,
    storage: form.storage || null, colour: form.colour || null, battery_health: form.battery || null,
    description: form.description || null, variant: form.variant || null, ram: form.ram || null,
    attributes: list(form.attributes), issues: list(form.issues), parts_history: form.parts || null,
    test_results: row.test_results, checked_at: row.checked_at, updated_at: row.updated_at,
    model: { brand: form.brand, name: form.name, category: form.category },
    media: images.map(image => ({ ...image })), marks: [],
  } : null, [form, images, price, row])

  async function save(event?: FormEvent): Promise<boolean> {
    event?.preventDefault()
    if (!form || !row) return false
    const base = Number(form.base), markup = Number(form.markup)
    if (!form.fixed && ((form.base && (!Number.isInteger(base) || base < 1 || !Number.isInteger(markup) || markup < 50000)) || (!form.base && row.fixed_price_exception))) { setMessage('Enter a whole-number base price and markup of at least ₦50,000.'); return false }
    if (form.fixed && !(form.brand.toLowerCase() === 'apple' && form.name.toLowerCase() === 'iphone 12 pro' && form.storage === '128GB' && list(form.attributes).includes('IDM'))) { setMessage('The fixed price requires iPhone 12 Pro, 128GB and IDM.'); return false }
    setBusy(true)
    try {
      const model = await db.from('models').upsert({ brand: form.brand.trim(), name: form.name.trim(), category: form.category }, { onConflict: 'brand,name' }).select('id').single()
      if (model.error) throw model.error
      const update = await db.from('units').update({
        model_id: model.data.id, condition: form.condition || null, storage: form.storage || null, colour: form.colour || null,
        ram: form.ram || null, variant: form.variant || null, description: form.description || null,
        attributes: list(form.attributes), issues: list(form.issues), base_price_naira: form.fixed ? null : (form.base ? base : null),
        markup_naira: form.fixed ? 0 : (form.base ? markup : 50000), fixed_price_exception: form.fixed,
        price_naira: form.fixed ? 300000 : form.base ? base + markup : row.price_naira,
        battery_health: form.battery || null, parts_history: form.parts || null, device_identifier: form.identifier || null,
        admin_note: form.adminNote || null,
      }).eq('id', id)
      if (update.error) throw update.error
      setMessage('Device saved.')
      await load()
      return true
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save device.'); return false }
    finally { setBusy(false) }
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []); event.target.value = ''
    if (!files.length) return
    if (files.some(file => !['image/jpeg','image/png','image/webp'].includes(file.type))) { setMessage('Use JPEG, PNG or WebP photographs.'); return }
    setUploading(true)
    try {
      let sortIndex = images.length
      for (const file of files) {
        const image = await createImageBitmap(file), scale = Math.min(1, 1800 / Math.max(image.width, image.height))
        const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * scale), height: Math.round(image.height * scale) })
        canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height); image.close()
        const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('Image optimisation failed.')), 'image/jpeg', .88))
        const path = id + '/' + crypto.randomUUID() + '.jpg'
        const stored = await db.storage.from('unit-media').upload(path, blob, { contentType: 'image/jpeg' })
        if (stored.error) throw stored.error
        const saved = await db.from('unit_media').insert({ unit_id: id, path, view, sort: sortIndex, is_primary: sortIndex === 0, description: imageDescription.trim() || file.name, source_name: imageSourceName.trim() || null, source_url: imageSourceUrl.trim() || null, licence_note: imageLicence.trim() || null })
        if (saved.error) throw saved.error
        sortIndex++
      }
      setMessage('Images uploaded. Choose the primary image and review the order.')
      await load()
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Image upload failed.') }
    finally { setUploading(false) }
  }
  async function setPrimary(image: ImageRow) {
    for (const item of images) {
      const result = await db.from('unit_media').update({ is_primary: item.id === image.id }).eq('id', item.id)
      if (result.error) { setMessage(result.error.message); return }
    }
    await load()
  }
  async function reorder(index: number, direction: -1 | 1) {
    const ordered = [...images], next = index + direction
    if (next < 0 || next >= ordered.length) return
    ;[ordered[index], ordered[next]] = [ordered[next], ordered[index]]
    for (let position = 0; position < ordered.length; position++) {
      const result = await db.from('unit_media').update({ sort: position }).eq('id', ordered[position].id)
      if (result.error) { setMessage(result.error.message); return }
    }
    await load()
  }
  async function deleteImage(image: ImageRow) {
    if (!window.confirm('Remove this photograph?')) return
    const result = await db.from('unit_media').delete().eq('id', image.id)
    if (result.error) { setMessage(result.error.message); return }
    await db.storage.from('unit-media').remove([image.path])
    await load()
  }
  async function publish() {
    if (!form?.condition || !images.length || !price) { setMessage('A condition, at least one photo and a selling price are required.'); return }
      if (!await save()) return
    const result = await db.from('units').update({ publication_status: 'published', status: 'available' }).eq('id', id)
    if (result.error) setMessage(result.error.message); else { setMessage('Device published.'); await load() }
  }
  async function unpublish() {
    const result = await db.from('units').update({ publication_status: 'draft' }).eq('id', id)
    if (result.error) setMessage(result.error.message); else { setMessage('Device unpublished.'); await load() }
  }
  async function sold() {
    if (!window.confirm('Mark this unit as sold?')) return
    const result = await db.from('units').update({ status: 'sold', publication_status: 'draft' }).eq('id', id)
    if (result.error) setMessage(result.error.message); else await load()
  }
  async function availability(status: 'available' | 'archived') {
    const result = await db.from('units').update({ status, publication_status: 'draft' }).eq('id', id)
    if (result.error) setMessage(result.error.message); else { setMessage(status === 'available' ? 'Marked available as a draft. Publish after review.' : 'Device archived.'); await load() }
  }
  async function remove() {
    if (!window.confirm('Permanently delete this device?')) return
    const privateRows = await db.from('unit_private').delete().eq('unit_id', id)
    if (privateRows.error) { setMessage(privateRows.error.message); return }
    const marks = await db.from('unit_marks').delete().eq('unit_id', id)
    if (marks.error) { setMessage(marks.error.message); return }
    const media = await db.from('unit_media').delete().eq('unit_id', id)
    if (media.error) { setMessage(media.error.message); return }
    const result = await db.from('units').delete().eq('id', id)
    if (result.error) { setMessage(result.error.message); return }
    const storage = await db.storage.from('unit-media').remove(images.map(image => image.path))
    if (storage.error) { setMessage('Device deleted, but some image files could not be removed: ' + storage.error.message); return }
    back()
  }
  if (!form || !row) return <main className="admin-screen"><p>{message || 'Loading device…'}</p></main>
  return <main className="admin-screen admin-editor"><button className="secondary-button" onClick={back}>← All devices</button>
    <header className="admin-editor-head"><div><p className="kicker">DEVICE / {row.ref}</p><h1>{form.brand} {form.name}</h1></div><div className="admin-actions"><button onClick={() => void save()} disabled={busy}>Save</button>{form && row.publication_status === 'published' ? <button className="secondary-button" onClick={() => void unpublish()}>Unpublish</button> : <button onClick={() => void publish()} disabled={busy}>Publish</button>}<button className="secondary-button" onClick={() => void sold()}>Mark sold</button>{row.status !== 'available' && <button className="secondary-button" onClick={() => void availability('available')}>Mark available</button>}<button className="secondary-button" onClick={() => void availability('archived')}>Archive</button><button className="danger-button" onClick={() => void remove()}>Delete</button></div></header>
    <div className="admin-editor-layout"><section className="admin-editor-main"><form className="admin-device-form" onSubmit={save}>
      <fieldset><legend>Device information</legend><div className="admin-form-grid"><label>Brand<input value={form.brand} onChange={e => edit('brand', e.target.value)} /></label><label>Model<input value={form.name} onChange={e => edit('name', e.target.value)} /></label><label>Type<input value={form.category} onChange={e => edit('category', e.target.value)} /></label><label>Condition<select value={form.condition} onChange={e => edit('condition', e.target.value)}><option value="">Choose condition</option><option>New</option><option>Open Box</option><option>UK Used — Grade A</option><option>UK Used — Grade B</option></select></label><label>Variant<input value={form.variant} onChange={e => edit('variant', e.target.value)} /></label><label>Storage<input value={form.storage} onChange={e => edit('storage', e.target.value)} /></label><label>RAM<input value={form.ram} onChange={e => edit('ram', e.target.value)} /></label><label>Colour<input value={form.colour} onChange={e => edit('colour', e.target.value)} /></label><label className="admin-wide">Description<textarea rows={3} value={form.description} onChange={e => edit('description', e.target.value)} /></label></div></fieldset>
      <fieldset><legend>Attributes and known issues</legend><div className="admin-form-grid"><label>Attributes<textarea rows={4} value={form.attributes} onChange={e => edit('attributes', e.target.value)} /><small>Physical SIM, eSIM, SIM unlocked, Chip unlock, No Face ID, IDM, IBM, or custom attributes.</small></label><label>Defects and limitations<textarea rows={4} value={form.issues} onChange={e => edit('issues', e.target.value)} /></label></div></fieldset>
      <fieldset><legend>Recorded details</legend><div className="admin-form-grid"><label>Battery health<input value={form.battery} onChange={e => edit('battery', e.target.value)} /></label><label>Parts history<input value={form.parts} onChange={e => edit('parts', e.target.value)} /></label><label>Device identifier<input value={form.identifier} onChange={e => edit('identifier', e.target.value)} /></label><label className="admin-wide">Private administrator note<input value={form.adminNote} onChange={e => edit('adminNote', e.target.value)} /></label></div></fieldset>
      <fieldset><legend>Price</legend><label className="admin-check"><input type="checkbox" checked={form.fixed} onChange={e => edit('fixed', e.target.checked)} /> Fixed iPhone 12 Pro 128GB IDM price</label><div className="admin-form-grid"><label>Base price (₦)<input type="number" min="1" value={form.base} disabled={form.fixed} onChange={e => edit('base', e.target.value)} /></label><label>Markup (₦)<input type="number" min="50000" value={form.markup} disabled={form.fixed} onChange={e => edit('markup', e.target.value)} /></label></div><p className="admin-price-calc">Base: {form.base ? '₦' + Number(form.base).toLocaleString('en-NG') : 'not set'} · Customer price: {price ? '₦' + price.toLocaleString('en-NG') : 'not set'}</p></fieldset>
    </form><section className="admin-images"><h2>Device photographs</h2><label>Photo view<select value={view} onChange={e => setView(e.target.value)}>{['front','back','left','right','top','bottom','closeup'].map(item => <option key={item}>{item}</option>)}</select></label><div className="admin-image-source"><label>Image description<input value={imageDescription} onChange={e => setImageDescription(e.target.value)} placeholder="Front of the pink iPhone 16" /></label><label>Source or library<input value={imageSourceName} onChange={e => setImageSourceName(e.target.value)} placeholder="Owner photograph / source name" /></label><label>Source URL<input type="url" value={imageSourceUrl} onChange={e => setImageSourceUrl(e.target.value)} placeholder="https://…" /></label><label>Licence or permission note<input value={imageLicence} onChange={e => setImageLicence(e.target.value)} placeholder="Owner supplied / licence terms" /></label></div><label className="admin-upload">{uploading ? 'Uploading…' : 'Upload JPEG, PNG or WebP'}<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading} onChange={upload} /></label><p>Uploads are resized to 1,800 px and stored as JPEG. Verify exact model and colour. For used devices, keep the real unit photographs visible; do not replace them with pristine stock images.</p>{images.map((image, index) => <article className="admin-image-row" key={image.id}>{image.url && <img src={image.url} alt={image.description || image.view} />}<div><strong>{image.view}{image.is_primary ? ' · Primary' : ''}</strong><small>{image.description}</small><button className="secondary-button" onClick={() => void setPrimary(image)}>{image.is_primary ? 'Primary image' : 'Make primary'}</button><button className="secondary-button" onClick={() => void reorder(index, -1)}>Move up</button><button className="secondary-button" onClick={() => void reorder(index, 1)}>Move down</button><button className="danger-button" onClick={() => void deleteImage(image)}>Remove image</button></div></article>)}</section></section>
      <aside className="admin-preview"><p className="admin-index">LIVE CUSTOMER CARD PREVIEW</p>{preview && <DeviceCard unit={preview} preview />}</aside></div>
    {message && <p className="admin-toast" role="status">{message}</p>}
  </main>
}
