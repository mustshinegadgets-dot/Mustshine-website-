import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | undefined

function firstNonEmpty(...values: Array<string | undefined>): string | undefined {
  for (const value of values) {
    const trimmed = value?.trim()
    if (trimmed) return trimmed
  }
  return undefined
}

function detectPrefixedSupabaseEnvNames(): string[] {
  if (typeof window !== 'undefined' || typeof process === 'undefined') return []
  return Object.keys(process.env)
    .filter(name =>
      /(?:^|_)SUPABASE_(?:URL|PUBLISHABLE(?:_DEFAULT)?_KEY|ANON_KEY|KEY)$/i.test(name),
    )
    .sort()
}

/** Initialize Supabase only when an operation actually needs it.
 *
 * App Router evaluates imported modules while collecting route data. Creating
 * the client at module scope made static routes such as sitemap.xml fail even
 * though those routes do not need the database.
 */
export function getSupabaseClient(): SupabaseClient {
  if (client) return client

  // Keep every NEXT_PUBLIC_* lookup static so Next.js inlines them into browser bundles.
  const supabaseUrl = firstNonEmpty(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_URL,
  )

  const supabaseKey = firstNonEmpty(
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_KEY,
    process.env.SUPABASE_PUBLISHABLE_KEY,
    process.env.SUPABASE_PUBLISHABLE_DEFAULT_KEY,
    process.env.SUPABASE_ANON_KEY,
    process.env.SUPABASE_KEY,
  )

  const missing = [
    !supabaseUrl ? 'NEXT_PUBLIC_SUPABASE_URL (or server-side SUPABASE_URL)' : null,
    !supabaseKey
      ? 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_SUPABASE_KEY, SUPABASE_PUBLISHABLE_KEY, SUPABASE_PUBLISHABLE_DEFAULT_KEY, SUPABASE_ANON_KEY, or SUPABASE_KEY)'
      : null,
  ].filter(Boolean)

  if (missing.length) {
    const isBrowser = typeof window !== 'undefined'
    const detectedNames = detectPrefixedSupabaseEnvNames()
    const detectedHint = detectedNames.length
      ? ` Detected Supabase-like variable name(s) in this runtime: ${detectedNames.join(', ')}. If your Vercel integration added a custom prefix, rename or map them to NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.`
      : ''
    const browserHint = isBrowser
      ? ' Note: browser routes such as /admin can only read variables prefixed with NEXT_PUBLIC_*.'
      : ''
    throw new Error(
      `Supabase configuration missing: ${missing.join('; ')}.${browserHint}${detectedHint}`,
    )
  }

  client = createClient(supabaseUrl!, supabaseKey!)
  return client
}

// Preserve the existing `db.from(...)`, `db.auth...` and `db.storage...` API.
// Accessing `db` itself is safe during route/module evaluation; the first real
// database operation initializes the client and reports a clear config error.
export const db = new Proxy({} as SupabaseClient, {
  get(_target, property) {
    const supabase = getSupabaseClient()
    const value = Reflect.get(supabase, property, supabase)
    return typeof value === 'function' ? value.bind(supabase) : value
  },
})
