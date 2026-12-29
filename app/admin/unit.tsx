'use client'
import { ChangeEvent, MouseEvent, useEffect, useState } from 'react'
import { db } from '../../lib/supabase'

async function shrink(file: File): Promise<Blob> {
  const img = await createImageBitmap(file)
  const k = Math.min(1, 1600 / Math.max(img.width, img.height))
  const c = Object.assign(document.createElement('canvas'), { width: img.width * k, height: img.height * k })
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  return new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('Could not read photo'))), 'image/jpeg', 0.82))
}

export default function Unit({ id, uid, back }: { id: string; uid: string; back: () => void }) {
  const [unit, setUnit] = useState<any>(null)
  const [media, setMedia] = useState<any[]>([])
  const [marks, setMarks] = useState<any[]>([])
  const [view, setView] = useState('front')
  const [kind, setKind] = useState('scratch')
  const [severity, setSeverity] = useState(1)
  const [note, setNote] = useState('')
  const [msg, setMsg] = useState('')

  async function load() {
    const u = await db.from('units').select('ref,status,models(brand,name)').eq('id', id).single(); setUnit(u.data)
    const m = await db.from('unit_media').select('*').eq('unit_id', id).order('sort')
    const rows = m.data ?? []
    const signed = rows.length ? (await db.storage.from('unit-media').createSignedUrls(rows.map(r => r.path), 3600)).data : []
    setMedia(rows.map((r, i) => ({ ...r, url: signed?.[i]?.signedUrl })))
    setMarks((await db.from('unit_marks').select('*').eq('unit_id', id)).data ?? [])
  }
  useEffect(() => { load() }, [id])

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; e.target.value = ''
    if (!file) return
    setMsg('Uploading…')
    try {
      const path = `${id}/${crypto.randomUUID()}.jpg`
      const up = await db.storage.from('unit-media').upload(path, await shrink(file), { contentType: 'image/jpeg' })
      if (up.error) throw up.error
      const row = await db.from('unit_media').insert({ unit_id: id, path, view, sort: media.length })
      if (row.error) throw row.error
      setMsg(''); load()
    } catch (err: any) { setMsg(err.message) }
  }
  async function mark(e: MouseEvent<HTMLImageElement>, media_id: string) {
    const r = e.currentTarget.getBoundingClientRect()
    const { error } = await db.from('unit_marks').insert({ unit_id: id, media_id, x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, kind, severity, note: note || null })
    setMsg(error?.message ?? ''); load()
  }
  async function status(s: string) {
    if (s === 'available' && !['front', 'back'].every(v => media.some(m => m.view === v))) return setMsg('Add a front and a back photo first.')
    const extra = s === 'available' ? { checked_at: new Date().toISOString().slice(0, 10), checked_by: uid } : {}
    const { error } = await db.from('units').update({ status: s, ...extra }).eq('id', id)
    setMsg(error?.message ?? `Now ${s}.`); load()
  }

  if (!unit) return <main>Loading…</main>
  return <main>
    <button className="alt" onClick={back}>‹ All devices</button>
    <h1>{unit.models.brand} {unit.models.name}</h1><p>{unit.ref} · {unit.status}</p>
    <div className="card">
      <label>Photo side<select value={view} onChange={e => setView(e.target.value)}>{['front', 'back', 'left', 'right', 'top', 'bottom', 'closeup'].map(v => <option key={v}>{v}</option>)}</select></label>
      <label>Add photo<input type="file" accept="image/*" onChange={upload} /></label>
    </div>
    <div className="card">
      <b>Mark damage: choose, then tap the photo</b>
      <select value={kind} onChange={e => setKind(e.target.value)}>{['scratch', 'dent', 'crack', 'wear', 'other'].map(v => <option key={v}>{v}</option>)}</select>
      <select value={severity} onChange={e => setSeverity(+e.target.value)}><option value={1}>Light</option><option value={2}>Noticeable</option><option value={3}>Heavy</option></select>
      <input value={note} onChange={e => setNote(e.target.value)} placeholder="Note, e.g. 1 cm near camera" />
    </div>
    <p>{msg}</p>
    {media.map(m => <div className="card" key={m.id}><b>{m.view}</b>
      <div className="photo"><img src={m.url} alt={m.view} onClick={e => mark(e, m.id)} />
        {marks.filter(k => k.media_id === m.id).map(k => <button key={k.id} className="dot" style={{ left: `${k.x * 100}%`, top: `${k.y * 100}%` }} aria-label={`Remove ${k.kind}`}
          onClick={async () => { await db.from('unit_marks').delete().eq('id', k.id); load() }} />)}
      </div></div>)}
    <button onClick={() => status('available')}>Publish</button>
    <button className="alt" onClick={() => status('sold')}>Mark sold</button>
    <button className="alt" onClick={() => status('archived')}>Archive</button>
  </main>
}
