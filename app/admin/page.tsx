'use client'
import { FormEvent, useEffect, useMemo, useState } from 'react'
import { db } from '../../lib/supabase'
import Unit from './unit'

const val = (f: FormData, k: string) => String(f.get(k) ?? '').trim() || null

export default function Admin() {
  const [uid, setUid] = useState<string | null>(null)
  const [authorized, setAuthorized] = useState(false)
  const [query, setQuery] = useState('')
  const [visibility, setVisibility] = useState('all')
  const [units, setUnits] = useState<any[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const verify = async (userId: string | null) => {
      setUid(userId)
      setAuthorized(Boolean(userId))
    }
    try {
      db.auth.getSession().then(({ data, error }) => {
        if (error) setMsg(error.message)
        void verify(data.session?.user.id ?? null)
      }).catch(error => setMsg(error instanceof Error ? error.message : 'Could not read staff session.'))
      const { data } = db.auth.onAuthStateChange((_e, s) => { void verify(s?.user.id ?? null) })
      return () => data.subscription.unsubscribe()
    } catch (error) {
      setAuthorized(false)
      setMsg(error instanceof Error ? error.message : 'Configure Supabase before staff sign-in.')
    }
  }, [])
  const load = () => db.from('units').select('id,ref,status,publication_status,price_naira,condition,storage,attributes,models(brand,name)').neq('status', 'archived')
    .order('updated_at', { ascending: false }).then(({ data, error }) => { setUnits(data ?? []); if (error) setMsg(error.message) })
  useEffect(() => { if (uid && authorized) load() }, [uid, authorized, open])

  const visible = useMemo(() => units.filter(u => {
    const model = Array.isArray(u.models) ? u.models[0] : u.models
    const haystack = [model?.brand, model?.name, u.ref, u.storage, u.condition, ...(u.attributes ?? [])].filter(Boolean).join(' ').toLowerCase()
    return (!query || haystack.includes(query.trim().toLowerCase())) && (visibility === 'all' || (visibility === 'draft' || visibility === 'published' ? u.publication_status === visibility : u.status === visibility))
  }), [query, units, visibility])

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget)
    const { error } = await db.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) })
    setMsg(error?.message ?? '')
  }
  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget, f = new FormData(form)
    const fixed = f.get('fixed') === 'on'
    const attributes = String(f.get('attributes') ?? '').split(/[\n,]/).map(value => value.trim()).filter(Boolean)
    const issues = String(f.get('issues') ?? '').split(/[\n,]/).map(value => value.trim()).filter(Boolean)
    const base = Number(f.get('base_price') || 0), markup = Number(f.get('markup') || 50000)
    if (fixed && !(String(val(f, 'brand')).toLowerCase() === 'apple' && String(val(f, 'model')).toLowerCase() === 'iphone 12 pro' && val(f, 'storage') === '128GB' && attributes.includes('IDM'))) return setMsg('The fixed-price exception is only for Apple iPhone 12 Pro 128GB with IDM.')
    if (!fixed && (!Number.isInteger(base) || base <= 0 || !Number.isInteger(markup) || markup < 50000)) return setMsg('Base price is required and markup must be at least ₦50,000.')
    const m = await db.from('models').upsert({ brand: val(f, 'brand'), name: val(f, 'model'), category: val(f, 'category') }, { onConflict: 'brand,name' }).select('id').single()
    if (m.error) return setMsg(m.error.message)
    const u = await db.from('units').insert({
      model_id: m.data.id, condition: val(f, 'condition'), status: 'available', publication_status: 'draft',
      price_naira: fixed ? 300000 : base + markup, base_price_naira: fixed ? null : base, markup_naira: fixed ? 0 : markup, fixed_price_exception: fixed,
      storage: val(f, 'storage'), colour: val(f, 'colour'), ram: val(f, 'ram'), variant: val(f, 'variant'),
      description: val(f, 'description'), attributes, issues, device_identifier: val(f, 'identifier'),
      admin_note: val(f, 'admin_note'),
      battery_health: val(f, 'battery'), parts_history: val(f, 'parts'), test_results: val(f, 'faceid') ? { face_id: val(f, 'faceid') } : {},
    }).select('id').single()
    if (u.error) return setMsg(u.error.message)
    const p = await db.from('unit_private').insert({ unit_id: u.data.id, imei_or_serial: val(f, 'imei'), cost_naira: val(f, 'cost') })
    if (p.error) return setMsg('Draft saved, but private cost/identifier details failed to save: ' + p.error.message)
    form.reset(); setOpen(u.data.id)
  }

  if (!uid) return <main><h1>Staff login</h1><form className="card" onSubmit={login}>
    <input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required />
    <button>Log in</button></form><p>{msg}</p></main>
  if (!authorized) return <main className="admin-screen"><h1>Staff access required</h1><p>{msg || 'This account does not have inventory permissions.'}</p><button className="alt" onClick={() => db.auth.signOut()}>Sign out</button></main>
  if (open) return <Unit id={open} uid={uid} back={() => setOpen(null)} />
  return <main>
    <h1>Devices</h1><p>{msg}</p>
    <div className="admin-filters"><label>Search<input value={query} onChange={e => setQuery(e.target.value)} placeholder="Model, reference, storage or feature" /></label><label>Filter<select value={visibility} onChange={e => setVisibility(e.target.value)}><option value="all">All inventory</option><option value="draft">Drafts</option><option value="published">Published</option><option value="sold">Sold</option></select></label></div>
    {visible.map(u => { const model = Array.isArray(u.models) ? u.models[0] : u.models; return <button className="alt" key={u.id} onClick={() => setOpen(u.id)}>{model?.brand} {model?.name} · {u.ref} · {u.status} · {u.publication_status}</button> })}
    <form className="card" onSubmit={add}>
      <h2>Add a device</h2>
      <label>Device type<select name="category">{['phone', 'laptop', 'tablet', 'console', 'camera', 'watch', 'audio', 'accessory'].map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Brand<input name="brand" placeholder="Apple" required /></label><label>Model<input name="model" placeholder="iPhone 15 Pro" required /></label>
      <label>Condition<select name="condition" defaultValue=""><option value="">Confirm before publishing</option><option>New</option><option>Open Box</option><option>UK Used — Grade A</option><option>UK Used — Grade B</option></select></label>
      <label>Variant<input name="variant" placeholder="Optional variant" /></label><label>Storage<input name="storage" placeholder="128GB" /></label><label>RAM<input name="ram" placeholder="8GB, where applicable" /></label><label>Colour<input name="colour" placeholder="Natural Titanium" /></label>
      <label>Short description<textarea name="description" rows={3} /></label>
      <label>Attributes, one per line<textarea name="attributes" rows={4} placeholder={'Physical SIM\neSIM\nSIM unlocked\nIDM'} /></label>
      <label>Known defects or limitations, one per line<textarea name="issues" rows={3} placeholder="No Face ID" /></label>
      <label>Supplied identifier or note<input name="identifier" placeholder="BH99" /></label>
      <label>Private administrator note<input name="admin_note" placeholder="Colour reported as pink; confirm against unit" /></label>
      <fieldset className="admin-price-field"><legend>Price calculation</legend><label>Base price (₦)<input name="base_price" type="number" min="1" step="1" placeholder="520000" /></label><label>Markup (₦)<input name="markup" type="number" min="50000" step="1000" defaultValue="50000" /></label><small>Ordinary devices require a markup of at least ₦50,000.</small><label className="admin-check"><input name="fixed" type="checkbox" /> iPhone 12 Pro 128GB IDM fixed price: ₦300,000</label></fieldset>
      <label>Battery health, if checked<input name="battery" type="number" min="1" max="100" placeholder="Percent" /></label><label>Parts history<input name="parts" placeholder="Not recorded" /></label>
      <select name="faceid"><option value="">Face ID: not recorded</option><option value="pass">Face ID works</option><option value="fail">Face ID not working</option></select>
      <label>IMEI or serial (private)<input name="imei" placeholder="Staff only" /></label><label>Internal purchase cost (₦)<input name="cost" type="number" min="0" placeholder="Staff only" /></label>
      <button>Save draft and add photos</button>
    </form>
    <button className="alt" onClick={() => db.auth.signOut()}>Log out</button>
  </main>
}
