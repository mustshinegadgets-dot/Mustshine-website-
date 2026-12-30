import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | undefined

/** Initialize Supabase only when an operation actually needs it.
 *
 * App Router evaluates imported modules while collecting route data. Creating
 * the client at module scope made static routes such as sitemap.xml fail even
 * though those routes do not need the database.
 */
export function getSupabaseClient(): SupabaseClient {
  if (client) return client

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    ?? process.env.SUPABASE_PUBLISHABLE_KEY
    ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ?? process.env.SUPABASE_ANON_KEY
    ?? process.env.NEXT_PUBLIC_SUPABASE_KEY

  const missing = [
    !supabaseUrl ? 'NEXT_PUBLIC_SUPABASE_URL (or SUPABASE_URL)' : null,
    !supabaseKey
      ? 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or SUPABASE_PUBLISHABLE_KEY, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_ANON_KEY, or NEXT_PUBLIC_SUPABASE_KEY)'
      : null,
  ].filter(Boolean)

  if (missing.length) {
    throw new Error(`Supabase is required for this operation, but the following environment variable(s) are missing: ${missing.join('; ')}. Add the URL and a publishable/anon key in the deployment environment.`)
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
