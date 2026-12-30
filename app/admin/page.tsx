'use client'

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { db } from '../../lib/supabase'
import { formatPrice } from '../../lib/catalog'
import {
  COMMON_ATTRIBUTES,
  COMMON_DEFECTS,
  CONDITION_GRADES,
  conditionGradeToLegacyEnum,
  displayCondition,
  FIXED_EXCEPTION_PRICE_NAIRA,
  isFixedPriceExceptionEligible,
  MIN_ORDINARY_MARKUP_NAIRA,
  NETWORK_STATUS_OPTIONS,
  normalizeTextList,
  SIM_CONFIG_OPTIONS,
  splitEntryText,
  toggleListValue,
} from '../../lib/inventory-options'
import Unit from './unit'

const val = (f: FormData, k: string) => String(f.get(k) ?? '').trim() || null

type AdminListRow = {
  id: string
  ref: string
  status: string
  publication_status: string
  price_naira: number | null
  condition: string | null
  condition_grade: string | null
  storage: string | null
  sim_config: string | null
  network_status: string | null
  attributes: string[] | null
  models: { brand: string | null; name: string | null } | Array<{ brand: string | null; name: string | null }> | null
  unit_media?: Array<{ id: string }> | null
}

async function checkStaffAuthorization(userId: string): Promise<{ authorized: boolean; reason: string }> {
  // Check public.staff table using user_id first, falling back to id if needed.
  const byUserId = await db.from('staff').select('user_id').eq('user_id', userId).maybeSingle()
  if (!byUserId.error) {
    return byUserId.data
      ? { authorized: true, reason: '' }
      : { authorized: false, reason: 'This account is not listed in public.staff.' }
  }

  // If column user_id does not exist (42703), try id column matching auth.uid()
  if (byUserId.error.code === '42703' || /column .*user_id.* does not exist/i.test(byUserId.error.message)) {
    const byId = await db.from('staff').select('id').eq('id', userId).maybeSingle()
    if (!byId.error) {
      return byId.data
        ? { authorized: true, reason: '' }
        : { authorized: false, reason: 'This account is not listed in public.staff.' }
    }
    return { authorized: false, reason: `Staff permission check failed: ${byId.error.message}` }
  }

  return { authorized: false, reason: `Staff permission check failed: ${byUserId.error.message}` }
}

const CREATE_ATTR_PRESETS = COMMON_ATTRIBUTES.filter(
  attr => !['Physical SIM', 'eSIM', 'Physical SIM + eSIM'].includes(attr),
)

export default function Admin() {
  const [uid, setUid] = useState<string | null>(null)
  const [authChecking, setAuthChecking] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const [authReason, setAuthReason] = useState('')
  const [query, setQuery] = useState('')
  const [visibility, setVisibility] = useState('all')
  const [units, setUnits] = useState<AdminListRow[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  // Controlled pricing & tag state for live feedback in Add Device form
  const [selectedAttrs, setSelectedAttrs] = useState<string[]>([])
  const [selectedDefects, setSelectedDefects] = useState<string[]>([])
  const [basePriceInput, setBasePriceInput] = useState('')
  const [markupInput, setMarkupInput] = useState(String(MIN_ORDINARY_MARKUP_NAIRA))
  const [fixedChecked, setFixedChecked] = useState(false)

  useEffect(() => {
    let active = true
    const verify = async (userId: string | null) => {
      if (!active) return
      setUid(userId)
      if (!userId) {
        setAuthorized(false)
        setAuthReason('')
        setAuthChecking(false)
        return
      }
      setAuthChecking(true)
      try {
        const result = await checkStaffAuthorization(userId)
        if (!active) return
        setAuthorized(result.authorized)
        setAuthReason(result.reason)
      } catch (error) {
        if (!active) return
        setAuthorized(false)
        setAuthReason(error instanceof Error ? error.message : 'Could not verify staff permissions.')
      } finally {
        if (active) setAuthChecking(false)
      }
    }

    try {
      db.auth.getSession()
        .then(({ data, error }) => {
          if (error) setMsg(error.message)
          void verify(data.session?.user.id ?? null)
        })
        .catch(error => {
          setMsg(error instanceof Error ? error.message : 'Could not read staff session.')
          setAuthChecking(false)
        })
      const { data } = db.auth.onAuthStateChange((_event, session) => {
        void verify(session?.user.id ?? null)
      })
      return () => {
        active = false
        data.subscription.unsubscribe()
      }
    } catch (error) {
      setAuthorized(false)
      setAuthChecking(false)
      setMsg(error instanceof Error ? error.message : 'Configure Supabase before staff sign-in.')
    }
  }, [])

  const load = useCallback(async () => {
    const result = await db
      .from('units')
      .select('id,ref,status,publication_status,price_naira,condition,condition_grade,storage,sim_config,network_status,attributes,models(brand,name),unit_media(id)')
      .order('updated_at', { ascending: false })
      .limit(200)
    if (result.error) {
      setMsg(result.error.message)
      return
    }
    setUnits((result.data ?? []) as unknown as AdminListRow[])
  }, [])

  useEffect(() => {
    if (uid && authorized && !open) void load()
  }, [uid, authorized, open, load])

  const visible = useMemo(() => units.filter(u => {
    const model = Array.isArray(u.models) ? u.models[0] : u.models
    const conditionText = displayCondition(u.condition_grade, u.condition)
    const haystack = [
      model?.brand, model?.name, u.ref, u.storage, conditionText,
      u.sim_config, u.network_status, ...(u.attributes ?? []),
    ].filter(Boolean).join(' ').toLowerCase()
    const matchesQuery = !query || haystack.includes(query.trim().toLowerCase())
    const matchesFilter = visibility === 'all'
      ? u.status !== 'archived'
      : visibility === 'draft' || visibility === 'published' || visibility === 'unpublished'
        ? u.publication_status === visibility && u.status !== 'archived'
        : u.status === visibility
    return matchesQuery && matchesFilter
  }), [query, units, visibility])

  const calculatedPrice = useMemo(() => {
    if (fixedChecked) return FIXED_EXCEPTION_PRICE_NAIRA
    const base = Number(basePriceInput)
    const markup = Number(markupInput)
    if (!basePriceInput || !Number.isFinite(base) || base <= 0) return null
    if (!Number.isFinite(markup) || markup < MIN_ORDINARY_MARKUP_NAIRA) return null
    return Math.round(base) + Math.round(markup)
  }, [basePriceInput, fixedChecked, markupInput])

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const { error } = await db.auth.signInWithPassword({
      email: String(form.get('email')),
      password: String(form.get('password')),
    })
    setMsg(error?.message ?? '')
  }

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formEl = event.currentTarget
    const f = new FormData(formEl)
    const brand = val(f, 'brand') ?? ''
    const modelName = val(f, 'model') ?? ''
    const storage = val(f, 'storage') ?? ''
    const conditionGrade = val(f, 'condition_grade')
    const simConfig = val(f, 'sim_config')
    const networkStatus = val(f, 'network_status')
    const attributes = normalizeTextList([...selectedAttrs, ...splitEntryText(String(f.get('custom_attributes') ?? ''))])
    const issues = normalizeTextList([...selectedDefects, ...splitEntryText(String(f.get('custom_issues') ?? ''))])

    if (fixedChecked && !isFixedPriceExceptionEligible(brand, modelName, storage, attributes)) {
      setMsg('The fixed-price exception is only valid for Apple iPhone 12 Pro 128GB with the IDM attribute.')
      return
    }

    const base = Number(basePriceInput)
    const markup = Number(markupInput)
    if (!fixedChecked && (!Number.isInteger(base) || base <= 0 || !Number.isInteger(markup) || markup < MIN_ORDINARY_MARKUP_NAIRA)) {
      setMsg('Enter a whole-number base price and a markup of at least ₦50,000.')
      return
    }

    const m = await db
      .from('models')
      .upsert({ brand, name: modelName, category: val(f, 'category') ?? 'phone' }, { onConflict: 'brand,name' })
      .select('id')
      .single()
    if (m.error) {
      setMsg(m.error.message)
      return
    }

    const legacyCondition = conditionGradeToLegacyEnum(conditionGrade)
    const faceId = val(f, 'faceid')
    const insertPayload = {
      model_id: m.data.id,
      condition: legacyCondition,
      condition_grade: conditionGrade,
      status: 'available',
      publication_status: 'draft',
      base_price_naira: fixedChecked ? null : base,
      markup_naira: fixedChecked ? 0 : markup,
      fixed_price_exception: fixedChecked,
      storage: storage || null,
      colour: val(f, 'colour'),
      ram: val(f, 'ram'),
      variant: val(f, 'variant'),
      sim_config: simConfig,
      network_status: networkStatus,
      description: val(f, 'description'),
      attributes,
      issues,
      device_identifier: val(f, 'identifier'),
      admin_note: val(f, 'admin_note'),
      battery_health: val(f, 'battery'),
      parts_history: val(f, 'parts'),
      test_results: faceId ? { face_id: faceId } : {},
    }

    const u = await db.from('units').insert(insertPayload).select('id').single()
    if (u.error) {
      setMsg(u.error.message)
      return
    }

    const imei = val(f, 'imei')
    const cost = val(f, 'cost')
    if (imei || cost) {
      const p = await db.from('unit_private').insert({ unit_id: u.data.id, imei_or_serial: imei, cost_naira: cost ? Number(cost) : null })
      if (p.error) {
        setMsg(`Draft saved, but private details failed to save: ${p.error.message}`)
      }
    }

    formEl.reset()
    setSelectedAttrs([])
    setSelectedDefects([])
    setBasePriceInput('')
    setMarkupInput(String(MIN_ORDINARY_MARKUP_NAIRA))
    setFixedChecked(false)
    setMsg('')
    setOpen(u.data.id)
  }

  if (!uid) {
    return (
      <main className="admin-screen">
        <div className="admin-login">
          <p className="kicker">MUSTHINE / STAFF</p>
          <h1>Staff login</h1>
          <p>Sign in with an authorised Musthine administrator account to manage inventory.</p>
          <form onSubmit={login}>
            <label>Email<input name="email" type="email" placeholder="name@musthine.com" required /></label>
            <label>Password<input name="password" type="password" placeholder="Password" required /></label>
            <button type="submit">Log in</button>
          </form>
          {msg && <p className="admin-message" role="alert">{msg}</p>}
        </div>
      </main>
    )
  }

  if (authChecking) {
    return (
      <main className="admin-screen">
        <p className="admin-loading">Verifying staff access…</p>
      </main>
    )
  }

  if (!authorized) {
    return (
      <main className="admin-screen">
        <div className="admin-login">
          <p className="kicker">ACCESS DENIED</p>
          <h1>Staff access required</h1>
          <p>{authReason || 'This account does not have inventory management permissions.'}</p>
          <button type="button" className="secondary-button" onClick={() => db.auth.signOut()}>Sign out</button>
        </div>
      </main>
    )
  }

  if (open) {
    return <Unit id={open} uid={uid} back={() => setOpen(null)} />
  }

  return (
    <main className="admin-screen">
      <header className="admin-head">
        <div>
          <p className="kicker">MUSTHINE / INVENTORY ADMIN</p>
          <h1>Device inventory</h1>
          <p>Add drafts, upload real photographs, verify condition and pricing, and publish only ready stock.</p>
        </div>
        <button type="button" className="secondary-button" onClick={() => db.auth.signOut()}>Log out</button>
      </header>

      {msg && <p className="admin-message" role="status">{msg}</p>}

      <div className="admin-workspace">
        <section className="admin-inventory">
          <div className="admin-section-title">
            <div>
              <span className="admin-index">SHELF</span>
              <h2>All units</h2>
            </div>
            <strong>{visible.length} shown</strong>
          </div>

          <div className="admin-filters">
            <label>
              Search
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Model, ref, storage, IDM…" />
            </label>
            <label>
              Status
              <select value={visibility} onChange={e => setVisibility(e.target.value)}>
                <option value="all">All active (excl. archived)</option>
                <option value="draft">Drafts</option>
                <option value="published">Published</option>
                <option value="unpublished">Unpublished</option>
                <option value="sold">Sold</option>
                <option value="archived">Archived</option>
              </select>
            </label>
          </div>

          <div className="admin-unit-list">
            {visible.length === 0 ? (
              <p className="admin-empty">No devices match this filter.</p>
            ) : (
              visible.map(u => {
                const model = Array.isArray(u.models) ? u.models[0] : u.models
                const mediaCount = u.unit_media?.length ?? 0
                const condLabel = displayCondition(u.condition_grade, u.condition) ?? 'Condition unconfirmed'
                const badgeClass = u.status === 'sold' ? 'sold' : u.publication_status
                const badgeText = u.status === 'sold' ? 'Sold' : u.status === 'archived' ? 'Archived' : u.publication_status
                return (
                  <button type="button" className="admin-unit-row" key={u.id} onClick={() => setOpen(u.id)}>
                    <span>
                      <strong>{[model?.brand, model?.name, u.storage].filter(Boolean).join(' ')}</strong>
                      <small>{u.ref} · {condLabel} · {mediaCount} {mediaCount === 1 ? 'photo' : 'photos'}</small>
                    </span>
                    <span className={`admin-status ${badgeClass}`}>{badgeText}</span>
                    <b>{formatPrice(u.price_naira)}</b>
                    <span aria-hidden="true">→</span>
                  </button>
                )
              })
            )}
          </div>
        </section>

        <section className="admin-create">
          <div className="admin-section-title">
            <div>
              <span className="admin-index">NEW ENTRY</span>
              <h2>Add a device</h2>
            </div>
            <strong>Saved as draft</strong>
          </div>

          <form className="admin-device-form" onSubmit={add}>
            <fieldset>
              <legend>Device identity</legend>
              <div className="admin-form-grid">
                <label>
                  Device type
                  <select name="category" defaultValue="phone">
                    {['phone', 'laptop', 'tablet', 'console', 'camera', 'watch', 'audio', 'accessory'].map(c => (
                      <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                    ))}
                  </select>
                </label>
                <label>Brand<input name="brand" placeholder="Apple" required /></label>
                <label>Model<input name="model" placeholder="iPhone 15 Pro" required /></label>
                <label>Storage<input name="storage" placeholder="128GB" /></label>
                <label>Colour<input name="colour" placeholder="Leave blank if unconfirmed" /></label>
                <label>Variant<input name="variant" placeholder="Optional variant" /></label>
                <label>RAM<input name="ram" placeholder="Where applicable" /></label>
                <label>
                  Condition
                  <select name="condition_grade" defaultValue="">
                    <option value="">Not yet confirmed (draft only)</option>
                    {CONDITION_GRADES.map(grade => (
                      <option key={grade} value={grade}>{grade}</option>
                    ))}
                  </select>
                </label>
              </div>
            </fieldset>

            <fieldset>
              <legend>SIM &amp; network</legend>
              <div className="admin-form-grid">
                <label>
                  SIM configuration
                  <select name="sim_config" defaultValue="">
                    <option value="">Not recorded</option>
                    {SIM_CONFIG_OPTIONS.map(option => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Network status
                  <select name="network_status" defaultValue="">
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
                {CREATE_ATTR_PRESETS.map(attr => (
                  <label className="admin-pill-check" key={attr}>
                    <input
                      type="checkbox"
                      checked={selectedAttrs.includes(attr)}
                      onChange={() => setSelectedAttrs(curr => toggleListValue(curr, attr))}
                    />
                    <span>{attr}</span>
                  </label>
                ))}
              </div>
              <label>
                Additional custom attributes (comma or line separated)
                <input name="custom_attributes" placeholder="Optional custom attributes" />
              </label>
            </fieldset>

            <fieldset>
              <legend>Defects &amp; limitations</legend>
              <p>Keep defects separate from device condition and network status.</p>
              <div className="admin-pill-grid">
                {COMMON_DEFECTS.map(defect => (
                  <label className="admin-pill-check" key={defect}>
                    <input
                      type="checkbox"
                      checked={selectedDefects.includes(defect)}
                      onChange={() => setSelectedDefects(curr => toggleListValue(curr, defect))}
                    />
                    <span>{defect}</span>
                  </label>
                ))}
              </div>
              <label>
                Other defects (comma or line separated)
                <textarea name="custom_issues" rows={2} placeholder="Any other administrator-entered issues" />
              </label>
            </fieldset>

            <fieldset>
              <legend>Pricing (server-enforced)</legend>
              <label className="admin-check">
                <input type="checkbox" checked={fixedChecked} onChange={e => setFixedChecked(e.target.checked)} />
                <span>iPhone 12 Pro 128GB IDM fixed-price exception: ₦300,000 exact</span>
              </label>
              <div className="admin-form-grid">
                <label>
                  Base price (₦)
                  <input
                    type="number"
                    min="1"
                    step="1"
                    disabled={fixedChecked}
                    value={basePriceInput}
                    onChange={e => setBasePriceInput(e.target.value)}
                    placeholder="520000"
                    required={!fixedChecked}
                  />
                </label>
                <label>
                  Markup (₦, min 50,000)
                  <input
                    type="number"
                    min={MIN_ORDINARY_MARKUP_NAIRA}
                    step="1000"
                    disabled={fixedChecked}
                    value={markupInput}
                    onChange={e => setMarkupInput(e.target.value)}
                    required={!fixedChecked}
                  />
                </label>
              </div>
              <div className="admin-price-calc">
                <span>Calculated customer selling price (enforced by database trigger)</span>
                <strong>{calculatedPrice ? formatPrice(calculatedPrice) : 'Enter valid pricing'}</strong>
                {!fixedChecked && Number(markupInput) > 0 && Number(markupInput) < MIN_ORDINARY_MARKUP_NAIRA && (
                  <small className="admin-inline-error">Ordinary markup must be at least ₦50,000.</small>
                )}
              </div>
            </fieldset>

            <fieldset>
              <legend>Optional recorded details &amp; private notes</legend>
              <div className="admin-form-grid">
                <label>Battery health (%)<input name="battery" type="number" min="1" max="100" placeholder="Leave blank if unchecked" /></label>
                <label>Parts history<input name="parts" placeholder="Leave blank if unverified" /></label>
                <label>
                  Face ID test
                  <select name="faceid" defaultValue="">
                    <option value="">Not recorded</option>
                    <option value="pass">Face ID works</option>
                    <option value="fail">Face ID not working</option>
                  </select>
                </label>
                <label>Device identifier (private)<input name="identifier" placeholder="e.g. BH99" /></label>
                <label className="admin-wide">Description (customer-visible)<textarea name="description" rows={2} /></label>
                <label className="admin-wide">Admin note (private)<input name="admin_note" placeholder="e.g. Supplier-reported colour; confirm unit" /></label>
                <label>IMEI or serial (private)<input name="imei" placeholder="Staff only" /></label>
                <label>Internal purchase cost (₦)<input name="cost" type="number" min="0" placeholder="Staff only" /></label>
              </div>
            </fieldset>

            <button type="submit">Save draft &amp; upload photos</button>
          </form>
        </section>
      </div>
    </main>
  )
}
