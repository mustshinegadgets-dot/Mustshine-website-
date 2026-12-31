export const CONDITION_GRADES = [
  'New',
  'Open Box',
  'UK Used — Grade A',
  'UK Used — Grade B',
  'Nigerian Used',
] as const

export type ConditionGrade = (typeof CONDITION_GRADES)[number]

export const SIM_CONFIG_OPTIONS = [
  'Physical SIM',
  'eSIM',
  'Physical SIM + eSIM',
] as const

export type SimConfig = (typeof SIM_CONFIG_OPTIONS)[number]

export const NETWORK_STATUS_OPTIONS = [
  'SIM Unlocked',
  'Network Locked',
  'eSIM Locked',
  'eSIM Unlocked',
  'Chip Unlock',
] as const

export type NetworkStatus = (typeof NETWORK_STATUS_OPTIONS)[number]

/** Common selectable device attributes preserved verbatim (including IDM and IBM). */
export const COMMON_ATTRIBUTES = [
  'No Face ID',
  'IDM',
  'IBM',
  'eSIM Locked',
  'eSIM Unlocked',
  'Physical SIM',
  'eSIM',
  'Physical SIM + eSIM',
] as const

/** Common independent defect entries for administrators. */
export const COMMON_DEFECTS = [
  'No Face ID',
  'Face ID not working',
  'Charging issue',
  'Display issue',
  'Camera issue',
  'Battery issue',
  'Speaker issue',
] as const

export const PRICE_PRESETS = [
  { label: 'Under ₦400k', min: '', max: '400000' },
  { label: '₦400k – ₦700k', min: '400000', max: '700000' },
  { label: '₦700k – ₦1m', min: '700000', max: '1000000' },
  { label: 'Over ₦1m', min: '1000000', max: '' },
] as const

export const MIN_ORDINARY_MARKUP_NAIRA = 50000
export const FIXED_EXCEPTION_PRICE_NAIRA = 300000

/**
 * Safely map the 5 customer-facing condition categories to the legacy
 * PostgreSQL `device_condition` enum values (`uk_used`, `brand_new`,
 * `refurbished`, `nigerian_used`). Returns `null` for `Open Box` so we never
 * cast an unsupported string into the enum or mislabel Open Box as New/Used.
 */
export function conditionGradeToLegacyEnum(grade: string | null | undefined): string | null {
  switch (grade) {
    case 'New':
      return 'brand_new'
    case 'UK Used — Grade A':
    case 'UK Used — Grade B':
      return 'uk_used'
    case 'Nigerian Used':
      return 'nigerian_used'
    case 'Open Box':
    default:
      return null
  }
}

/**
 * Human-readable condition label prioritizing exact `condition_grade` and
 * falling back transparently to legacy `condition` values without inventing
 * Grade A/B distinctions.
 */
export function displayCondition(conditionGrade: string | null | undefined, legacyCondition: string | null | undefined): string | null {
  const grade = conditionGrade?.trim()
  if (grade) return grade

  const raw = legacyCondition?.trim()
  if (!raw) return null

  const normalized = raw.toLowerCase().replace(/_/g, ' ')
  if (normalized === 'brand new' || normalized === 'new') return 'New'
  if (normalized === 'open box') return 'Open Box'
  if (normalized === 'nigerian used') return 'Nigerian Used'
  if (normalized === 'uk used') return 'UK Used'
  if (normalized === 'refurbished') return 'Refurbished'
  return raw
}

export function normalizeTextList(values: unknown): string[] {
  if (!Array.isArray(values)) return []
  const seen = new Set<string>()
  const result: string[] = []
  for (const value of values) {
    const cleaned = String(value ?? '').trim()
    if (!cleaned) continue
    const key = cleaned.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    result.push(cleaned)
  }
  return result
}

export function splitEntryText(value: string): string[] {
  return normalizeTextList(value.split(/[\n,]+/))
}

export function toggleListValue(list: string[], value: string): string[] {
  const key = value.toLowerCase()
  const exists = list.some(item => item.toLowerCase() === key)
  return exists ? list.filter(item => item.toLowerCase() !== key) : [...list, value]
}

export function isFixedPriceExceptionEligible(brand: string, model: string, storage: string, attributes: string[]): boolean {
  return brand.trim().toLowerCase() === 'apple'
    && model.trim().toLowerCase() === 'iphone 12 pro'
    && storage.trim().toUpperCase() === '128GB'
    && attributes.some(attr => attr.trim().toUpperCase() === 'IDM')
}

export function formatBatteryHealth(value: string | number | null | undefined): string | null {
  if (value === null || value === undefined) return null
  const text = String(value).trim()
  if (!text) return null
  return /^\d+$/.test(text) ? `${text}%` : text
}

export function formatTestResults(value: unknown): string[] {
  if (!value) return []
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed || trimmed === '{}') return []
    try {
      const parsed = JSON.parse(trimmed)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return formatTestResults(parsed)
      }
    } catch {
      // Plain text test result string
    }
    return [trimmed]
  }
  if (typeof value === 'object' && !Array.isArray(value)) {
    const entries = Object.entries(value as Record<string, unknown>)
    return entries
      .map(([k, v]) => {
        if (v === null || v === undefined || String(v).trim() === '') return null
        const label = k
          .replace(/_/g, ' ')
          .replace(/\b\w/g, c => c.toUpperCase())
          .replace(/\bId\b/g, 'ID')
          .replace(/\bEsim\b/g, 'eSIM')
          .replace(/\bSim\b/g, 'SIM')
        const normalized = String(v).trim()
        const display = normalized.toLowerCase() === 'pass'
          ? 'Working'
          : normalized.toLowerCase() === 'fail'
            ? 'Not working'
            : normalized
        return `${label}: ${display}`
      })
      .filter((item): item is string => Boolean(item))
  }
  return []
}

export function deriveSimConfig(simConfig: string | null | undefined, attributes: string[]): SimConfig | null {
  if (simConfig?.trim()) {
    const match = SIM_CONFIG_OPTIONS.find(option => option.toLowerCase() === simConfig.trim().toLowerCase())
    if (match) return match
  }
  const lower = new Set(attributes.map(a => a.trim().toLowerCase()))
  if (lower.has('physical sim + esim')) return 'Physical SIM + eSIM'
  const hasPhysical = lower.has('physical sim')
  const hasEsim = lower.has('esim')
  if (hasPhysical && hasEsim) return 'Physical SIM + eSIM'
  if (hasEsim) return 'eSIM'
  if (hasPhysical) return 'Physical SIM'
  return null
}

export function deriveNetworkStatuses(networkStatus: string | null | undefined, attributes: string[]): string[] {
  const found: string[] = []
  const push = (val: string) => {
    if (!found.some(item => item.toLowerCase() === val.toLowerCase())) found.push(val)
  }
  if (networkStatus?.trim()) push(networkStatus.trim())
  for (const attr of attributes) {
    const lower = attr.trim().toLowerCase()
    if (lower === 'sim unlocked') push('SIM Unlocked')
    else if (lower === 'network locked' || lower === 'sim locked') push('Network Locked')
    else if (lower === 'esim locked') push('eSIM Locked')
    else if (lower === 'esim unlocked') push('eSIM Unlocked')
    else if (lower === 'chip unlock' || lower === 'chip unlocked') push('Chip Unlock')
  }
  return found
}

export function deriveProminentDefects(issues: string[], attributes: string[], testResults: unknown): string[] {
  const defects: string[] = []
  const add = (label: string) => {
    const trimmed = label.trim()
    if (!trimmed) return
    if (!defects.some(existing => existing.toLowerCase() === trimmed.toLowerCase())) defects.push(trimmed)
  }
  for (const issue of issues) add(issue)
  for (const attr of attributes) {
    if (attr.trim().toLowerCase() === 'no face id') add('No Face ID')
  }
  if (testResults && typeof testResults === 'object' && !Array.isArray(testResults)) {
    const record = testResults as Record<string, unknown>
    if (String(record.face_id ?? '').toLowerCase() === 'fail') {
      if (!defects.some(d => d.toLowerCase().includes('face id'))) add('Face ID not working')
    }
  }
  return defects
}
