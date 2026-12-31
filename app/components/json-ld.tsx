type JsonLdProps = {
  data: Record<string, unknown> | null | undefined
}

/**
 * Safely embeds schema.org JSON-LD into a server-rendered page.
 * Escapes `<` to prevent script-tag breakouts when dynamic product data is included.
 */
export default function JsonLd({ data }: JsonLdProps) {
  if (!data) return null
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
