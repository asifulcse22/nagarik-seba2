import { getCloudflareContext } from '@opennextjs/cloudflare'

type RuntimeBindings = {
  DATABASE_URL?: string
  AUTH_SECRET?: string
}

/** Read Cloudflare dashboard secrets from the active Worker request context. */
export function getRuntimeBinding(name: keyof RuntimeBindings): string | undefined {
  try {
    const bindings = getCloudflareContext().env as unknown as RuntimeBindings
    const value = bindings[name]
    if (typeof value === 'string' && value.trim()) return value.trim()
  } catch {
    // The Cloudflare request context is unavailable during ordinary local Next.js runs.
  }

  const value = process.env[name]
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}
