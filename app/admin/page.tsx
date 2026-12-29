'use client'
import { FormEvent, useEffect, useState } from 'react'
import { db } from '../../lib/supabase'
import Unit from './unit'

const val = (f: FormData, k: string) => String(f.get(k) ?? '').trim() || null

export default function Admin() {
  const [uid, setUid] = useState<string | null>(null)
  const [units, setUnits] = useState<any[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    db.auth.getSession().then(({ data }) => setUid(data.session?.user.id ?? null))
    const { data } = db.auth.onAuthStateChange((_e, s) => setUid(s?.user.id ?? null))
    return () => data.subscription.unsubscribe()
  }, [])
  const load = () => db.from('units').select('id,ref,status,price_naira,models(brand,name)').neq('status', 'archived')
    .order('updated_at', { ascending: false }).then(({ data, error }) => { setUnits(data ?? []); if (error) setMsg(error.message) })
  useEffect(() => { if (uid) load() }, [uid, open])

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget)
    const { error } = await db.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) })
    setMsg(error?.message ?? '')
  }
  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget, f = new FormData(form)
    const m = await db.from('models').upsert({ brand: val(f, 'brand'), name: val(f, 'model'), category: val(f, 'category') }, { onConflict: 'brand,name' }).select('id').single()
    if (m.error) return setMsg(m.error.message)
    const u = await db.from('units').insert({
      model_id: m.data.id, condition: val(f, 'condition'), price_naira: val(f, 'price'), storage: val(f, 'storage'), colour: val(f, 'colour'),
      battery_health: val(f, 'battery'), parts_history: val(f, 'parts'), test_results: val(f, 'faceid') ? { face_id: val(f, 'faceid') } : {},
    }).select('id').single()
    if (u.error) return setMsg(u.error.message)
    const p = await db.from('unit_private').insert({ unit_id: u.data.id, imei_or_serial: val(f, 'imei'), cost_naira: val(f, 'cost') })
    setMsg(p.error?.message ?? ''); form.reset(); setOpen(u.data.id)
  }

  if (!uid) return <main><h1>Staff login</h1><form className="card" onSubmit={login}>
    <input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required />
    <button>Log in</button></form><p>{msg}</p></main>
  if (open) return <Unit id={open} uid={uid} back={() => setOpen(null)} />
  return <main>
    <h1>Devices</h1><p>{msg}</p>
    {units.map(u => <button className="alt" key={u.id} onClick={() => setOpen(u.id)}>{u.models.brand} {u.models.name} · {u.ref} · {u.status}</button>)}
    <form className="card" onSubmit={add}>
      <h2>Add a device</h2>
      <select name="category">{['phone', 'laptop', 'console', 'camera', 'watch', 'audio', 'accessory'].map(c => <option key={c}>{c}</option>)}</select>
      <input name="brand" placeholder="Brand, e.g. Apple" required /><input name="model" placeholder="Model, e.g. iPhone 14 Pro Max" required />
      <select name="condition"><option value="uk_used">UK used</option><option value="brand_new">Brand new</option><option value="refurbished">Refurbished</option><option value="nigerian_used">Nigerian used</option></select>
      <input name="price" type="number" min="1" placeholder="Price ₦ (leave empty: ask for today’s price)" />
      <input name="storage" placeholder="Storage" /><input name="colour" placeholder="Colour" />
      <input name="battery" type="number" min="1" max="100" placeholder="Battery health %" /><input name="parts" placeholder="Parts history" />
      <select name="faceid"><option value="">Face ID: not applicable</option><option value="pass">Face ID works</option><option value="fail">Face ID not working</option></select>
      <input name="imei" placeholder="IMEI or serial (private)" /><input name="cost" type="number" placeholder="Your cost ₦ (private)" />
      <button>Save draft and add photos</button>
    </form>
    <button className="alt" onClick={() => db.auth.signOut()}>Log out</button>
  </main>
}
