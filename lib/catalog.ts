import { db } from './supabase'

export type PublicModel = {
  brand: string | null
  name: string | null
  category: string | null
}

export type PublicMedia = {
  id: string
  path: string
  view: string | null
  sort: number | null
  url: string | null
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
  status: string
  price_naira: number | null
  storage: string | null
  colour: string | null
  battery_health: string | null
  parts_history: string | null
  test_results: string | null
  checked_at: string | null
  updated_at: string | null
  model: PublicModel
  media: PublicMedia[]
  marks: PublicMark[]
}

type MediaRow = Omit<PublicMedia, 'url'>
type ModelRow = PublicModel | PublicModel[] | null

type UnitRow = {
  id: string
  ref: string
  condition: string | null
  status: string
  price_naira: number | null
  storage: string | null
  colour: string | null
  battery_health: string | null
  parts_history: string | null
  test_results: string | null
  checked_at: string | null
  updated_at: string | null
  models: ModelRow
  unit_media: MediaRow[] | null
}

const publicUnitFields = [
  'id',
  'ref',
  'condition',
  'status',
  'price_naira',
  'storage',
  'colour',
  'battery_health',
  'parts_history',
  'test_results',
  'checked_at',
  'updated_at',
  'models(brand,name,category)',
  'unit_media(id,path,view,sort)',
].join(',')

function oneModel(value: ModelRow): PublicModel {
  const model = Array.isArray(value) ? value[0] : value
  return {
    brand: model?.brand ?? null,
    name: model?.name ?? null,
    category: model?.category ?? null,
  }
}

async function signMedia(media: MediaRow[]): Promise<PublicMedia[]> {
  if (!media.length) return []

  const paths = media.map(item => item.path)
  const signed = await db.storage.from('unit-media').createSignedUrls(paths, 3600)
  const signedByPath = new Map((signed.data ?? []).map(item => [item.path, item.signedUrl]))

  return media
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .map(item => ({ ...item, url: signedByPath.get(item.path) ?? null }))
}

function toPublicUnit(row: UnitRow, media: PublicMedia[], marks: PublicMark[] = []): PublicUnit {
  return {
    id: row.id,
    ref: row.ref,
    condition: row.condition,
    status: row.status,
    price_naira: row.price_naira,
    storage: row.storage,
    colour: row.colour,
    battery_health: row.battery_health,
    parts_history: row.parts_history,
    test_results: row.test_results,
    checked_at: row.checked_at,
    updated_at: row.updated_at,
    model: oneModel(row.models),
    media,
    marks,
  }
}

export async function getAvailableUnits() {
  const result = await db
    .from('units')
    .select(publicUnitFields)
    .eq('status', 'available')
    .order('updated_at', { ascending: false })
    .limit(24)

  if (result.error) {
    console.error('Could not load public catalog', result.error.message)
    return { units: [] as PublicUnit[], failed: true }
  }

  const rows = (result.data ?? []) as unknown as UnitRow[]
  const units = await Promise.all(rows.map(async row => toPublicUnit(row, await signMedia(row.unit_media ?? []))))
  return { units, failed: false }
}

export async function getAvailableUnit(id: string) {
  const result = await db
    .from('units')
    .select(publicUnitFields)
    .eq('id', id)
    .eq('status', 'available')
    .maybeSingle()

  if (result.error || !result.data) return null

  const row = result.data as unknown as UnitRow
  const marksResult = await db
    .from('unit_marks')
    .select('id,media_id,closeup_id,x,y,kind,severity,note')
    .eq('unit_id', id)
    .limit(60)

  const marks = (marksResult.data ?? []) as unknown as PublicMark[]
  return toPublicUnit(row, await signMedia(row.unit_media ?? []), marks)
}

export function formatPrice(value: number | null) {
  if (!value || value <= 0) return "Ask for today's price"
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(value)
}

export function displayModel(unit: Pick<PublicUnit, 'model'>) {
  return [unit.model.brand, unit.model.name].filter(Boolean).join(' ') || 'Device'
}

export function whatsappForUnit(unit: Pick<PublicUnit, 'ref' | 'model'>) {
  const model = displayModel(unit)
  const text = `Hi Mustshine, I want to ask about ${model} unit ${unit.ref}. Is it still available?`
  return `https://wa.me/2348066025051?text=${encodeURIComponent(text)}`
}
