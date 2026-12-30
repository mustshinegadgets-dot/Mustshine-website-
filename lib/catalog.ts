import { db } from './supabase'
import { whatsappLink } from './contact'
import {
  deriveNetworkStatuses,
  deriveProminentDefects,
  deriveSimConfig,
  displayCondition,
  formatBatteryHealth,
  normalizeTextList,
} from './inventory-options'

export type PublicModel = { brand: string | null; name: string | null; category: string | null }
export type PublicMedia = {
  id: string
  path: string
  view: string | null
  sort: number | null
  url: string | null
  is_primary?: boolean
  description?: string | null
}
export type PublicMark = {
  id: string
  media_id: string | null
  closeup_id: string | null
  x: number | null
  y: number | null
  kind: string | null
  severity: number | null
  note: string | null
}

export type PublicUnit = {
  id: string
  ref: string
  condition: string | null
  condition_grade: string | null
  status: string
  price_naira: number | null
  storage: string | null
  colour: string | null
  sim_config: string | null
  network_status: string | null
  battery_health: string | null
  description: string | null
  variant: string | null
  ram: string | null
  attributes: string[]
  issues: string[]
  parts_history: string | null
  test_results: unknown
  checked_at: string | null
  updated_at: string | null
  model: PublicModel
  media: PublicMedia[]
  marks: PublicMark[]
}

export type CatalogLoadResult = {
  units: PublicUnit[]
  failed: boolean
  errorMessage: string | null
}

type MediaRow = Omit<PublicMedia, 'url'>
type ModelRow = PublicModel | PublicModel[] | null
type UnitRow = Omit<PublicUnit, 'model' | 'media' | 'marks' | 'attributes' | 'issues' | 'battery_health'> & {
  battery_health: string | number | null
  attributes: unknown
  issues: unknown
  models: ModelRow
  unit_media: MediaRow[] | null
}

const publicUnitFields = [
  'id', 'ref', 'condition', 'condition_grade', 'status', 'price_naira',
  'storage', 'colour', 'sim_config', 'network_status', 'battery_health',
  'description', 'variant', 'ram', 'attributes', 'issues',
  'parts_history', 'test_results', 'checked_at', 'updated_at',
  'models(brand,name,category)', 'unit_media(id,path,view,sort,is_primary,description)',
].join(',')

// Public column selection for exact-unit catalog queries.
// Never includes base_price_naira, markup_naira, admin_note, device_identifier, or inventory_key.

function oneModel(value: ModelRow): PublicModel {
  const model = Array.isArray(value) ? value[0] : value
  return { brand: model?.brand ?? null, name: model?.name ?? null, category: model?.category ?? null }
}

async function signMedia(media: MediaRow[]): Promise<PublicMedia[]> {
  if (!media.length) return []
  let signedByPath = new Map<string, string | null>()
  try {
    const signed = await db.storage.from('unit-media').createSignedUrls(media.map(item => item.path), 3600)
    if (signed.error) console.error('Could not sign catalog images', signed.error.message)
    signedByPath = new Map((signed.data ?? []).map(item => [item.path, item.signedUrl]))
  } catch (error) {
    console.error('Could not sign catalog images', error instanceof Error ? error.message : 'Unknown storage error')
  }
  return [...media]
    .sort((a, b) => Number(Boolean(b.is_primary)) - Number(Boolean(a.is_primary)) || (a.sort ?? 0) - (b.sort ?? 0))
    .map(item => ({ ...item, url: signedByPath.get(item.path) ?? null }))
}

function toPublicUnit(row: UnitRow, media: PublicMedia[], marks: PublicMark[] = []): PublicUnit {
  return {
    id: row.id,
    ref: row.ref,
    condition: row.condition ?? null,
    condition_grade: row.condition_grade ?? null,
    status: row.status,
    price_naira: row.price_naira === null || row.price_naira === undefined ? null : Number(row.price_naira),
    storage: row.storage ?? null,
    colour: row.colour ?? null,
    sim_config: row.sim_config ?? null,
    network_status: row.network_status ?? null,
    battery_health: formatBatteryHealth(row.battery_health),
    description: row.description ?? null,
    variant: row.variant ?? null,
    ram: row.ram ?? null,
    attributes: normalizeTextList(row.attributes),
    issues: normalizeTextList(row.issues),
    parts_history: row.parts_history ?? null,
    test_results: row.test_results ?? null,
    checked_at: row.checked_at ?? null,
    updated_at: row.updated_at ?? null,
    model: oneModel(row.models),
    media,
    marks,
  }
}

function isMissingColumnError(message: string | undefined): boolean {
  if (!message) return false
  return /column .* does not exist/i.test(message) || /schema cache/i.test(message)
}

export async function getAvailableUnits(): Promise<CatalogLoadResult> {
  try {
    let result = await db
      .from('units')
      .select(publicUnitFields)
      .eq('status', 'available')
      .eq('publication_status', 'published')
      .order('updated_at', { ascending: false })
      .limit(200)

    if (result.error && isMissingColumnError(result.error.message)) {
      console.error('Structured inventory columns missing; migration needs to be applied:', result.error.message)
      return {
        units: [],
        failed: true,
        errorMessage: `Database schema mismatch: ${result.error.message}. Apply supabase/migrations/20261230120000_inventory_editor.sql in Supabase.`,
      }
    }

    if (result.error) {
      console.error('Could not load public catalog', result.error.message)
      return { units: [], failed: true, errorMessage: result.error.message }
    }

    const rows = (result.data ?? []) as unknown as UnitRow[]
    const units = await Promise.all(rows.map(async row => toPublicUnit(row, await signMedia(row.unit_media ?? []))))
    return { units, failed: false, errorMessage: null }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown Supabase error'
    console.error('Could not load public catalog', message)
    return { units: [], failed: true, errorMessage: message }
  }
}

export async function getAvailableUnit(id: string): Promise<PublicUnit | null> {
  try {
    let result = await db
      .from('units')
      .select(publicUnitFields)
      .eq('id', id)
      .eq('status', 'available')
      .eq('publication_status', 'published')
      .maybeSingle()

    if (result.error && isMissingColumnError(result.error.message)) {
      console.error('Structured inventory columns missing on detail query; refusing unguarded fallback:', result.error.message)
      return null
    }

    if (result.error || !result.data) {
      if (result.error) console.error('Could not load public device details', result.error.message)
      return null
    }

    const row = result.data as unknown as UnitRow
    const marksResult = await db
      .from('unit_marks')
      .select('id,media_id,closeup_id,x,y,kind,severity,note')
      .eq('unit_id', id)
      .limit(60)
    if (marksResult.error) console.error('Could not load device condition marks', marksResult.error.message)
    const marks = (marksResult.data ?? []) as unknown as PublicMark[]
    return toPublicUnit(row, await signMedia(row.unit_media ?? []), marks)
  } catch (error) {
    console.error('Could not load public device details', error instanceof Error ? error.message : 'Unknown Supabase error')
    return null
  }
}

export function formatPrice(value: number | null | undefined) {
  if (!value || value <= 0) return "Ask for today's price"
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value)
}

export function displayModel(unit: Pick<PublicUnit, 'model'>) {
  return [unit.model.brand, unit.model.name].filter(Boolean).join(' ') || 'Device'
}

export function getUnitConditionLabel(unit: Pick<PublicUnit, 'condition_grade' | 'condition'>) {
  return displayCondition(unit.condition_grade, unit.condition)
}

export function getUnitSimLabel(unit: Pick<PublicUnit, 'sim_config' | 'attributes'>) {
  return deriveSimConfig(unit.sim_config, unit.attributes)
}

export function getUnitNetworkLabels(unit: Pick<PublicUnit, 'network_status' | 'attributes'>) {
  return deriveNetworkStatuses(unit.network_status, unit.attributes)
}

export function getUnitDefects(unit: Pick<PublicUnit, 'issues' | 'attributes' | 'test_results'>) {
  return deriveProminentDefects(unit.issues, unit.attributes, unit.test_results)
}

export function whatsappForUnit(unit: Pick<PublicUnit, 'ref' | 'model' | 'storage' | 'colour' | 'price_naira' | 'condition_grade' | 'condition'>) {
  const details = [
    displayModel(unit),
    unit.storage,
    unit.colour,
  ].filter(Boolean).join(' — ')
  const condition = getUnitConditionLabel(unit)
  const price = formatPrice(unit.price_naira)
  const lines = [
    `Hi Musthine, I want to enquire about this device:`,
    `${details} (Ref: ${unit.ref})`,
    condition ? `Condition: ${condition}` : null,
    `Listed price: ${price}`,
    'Is it still available?',
  ].filter(Boolean)
  return whatsappLink(lines.join('\n'))
}
