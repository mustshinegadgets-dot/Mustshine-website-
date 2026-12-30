import { db } from './supabase'
import { whatsappLink } from './contact'

export type PublicModel = { brand: string | null; name: string | null; category: string | null }
export type PublicMedia = { id: string; path: string; view: string | null; sort: number | null; url: string | null; is_primary?: boolean; description?: string | null }
export type PublicMark = { id: string; media_id: string | null; closeup_id: string | null; x: number | null; y: number | null; kind: string | null; severity: number | null; note: string | null }

export type PublicUnit = {
  id: string
  ref: string
  condition: string | null
  status: string
  price_naira: number | null
  storage: string | null
  colour: string | null
  battery_health: string | null
  description: string | null
  variant: string | null
  ram: string | null
  attributes: string[]
  issues: string[]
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
type UnitRow = Omit<PublicUnit, 'model' | 'media' | 'marks'> & { models: ModelRow; unit_media: MediaRow[] | null }

const publicUnitFields = [
  'id', 'ref', 'condition', 'status', 'price_naira', 'storage', 'colour', 'battery_health',
  'description', 'variant', 'ram', 'attributes', 'issues', 'parts_history', 'test_results', 'checked_at', 'updated_at',
  'models(brand,name,category)', 'unit_media(id,path,view,sort,is_primary,description)',
].join(',')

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
  return [...media].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || (a.sort ?? 0) - (b.sort ?? 0))
    .map(item => ({ ...item, url: signedByPath.get(item.path) ?? null }))
}

function toPublicUnit(row: UnitRow, media: PublicMedia[], marks: PublicMark[] = []): PublicUnit {
  return {
    id: row.id, ref: row.ref, condition: row.condition, status: row.status, price_naira: row.price_naira,
    storage: row.storage, colour: row.colour, battery_health: row.battery_health, description: row.description,
    variant: row.variant, ram: row.ram, attributes: row.attributes ?? [], issues: row.issues ?? [],
    parts_history: row.parts_history, test_results: row.test_results, checked_at: row.checked_at, updated_at: row.updated_at,
    model: oneModel(row.models), media, marks,
  }
}

export async function getAvailableUnits() {
  try {
    const result = await db.from('units').select(publicUnitFields)
      .eq('status', 'available').eq('publication_status', 'published')
      .order('updated_at', { ascending: false }).limit(100)
    if (result.error) {
      console.error('Could not load public catalog', result.error.message)
      return { units: [] as PublicUnit[], failed: true }
    }
    const rows = (result.data ?? []) as unknown as UnitRow[]
    return { units: await Promise.all(rows.map(async row => toPublicUnit(row, await signMedia(row.unit_media ?? [])))), failed: false }
  } catch (error) {
    console.error('Could not load public catalog', error instanceof Error ? error.message : 'Unknown Supabase error')
    return { units: [] as PublicUnit[], failed: true }
  }
}

export async function getAvailableUnit(id: string) {
  try {
    const result = await db.from('units').select(publicUnitFields).eq('id', id)
      .eq('status', 'available').eq('publication_status', 'published').maybeSingle()
    if (result.error || !result.data) {
      if (result.error) console.error('Could not load public device details', result.error.message)
      return null
    }
    const row = result.data as unknown as UnitRow
    const marksResult = await db.from('unit_marks').select('id,media_id,closeup_id,x,y,kind,severity,note').eq('unit_id', id).limit(60)
    if (marksResult.error) console.error('Could not load device condition marks', marksResult.error.message)
    const marks = (marksResult.data ?? []) as unknown as PublicMark[]
    return toPublicUnit(row, await signMedia(row.unit_media ?? []), marks)
  } catch (error) {
    console.error('Could not load public device details', error instanceof Error ? error.message : 'Unknown Supabase error')
    return null
  }
}

export function formatPrice(value: number | null) {
  if (!value || value <= 0) return "Ask for today's price"
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value)
}

export function displayModel(unit: Pick<PublicUnit, 'model'>) {
  return [unit.model.brand, unit.model.name].filter(Boolean).join(' ') || 'Device'
}

export function whatsappForUnit(unit: Pick<PublicUnit, 'ref' | 'model'>) {
  return whatsappLink(`Hi Musthine, I want to ask about ${displayModel(unit)} unit ${unit.ref}. Is it still available?`)
}
