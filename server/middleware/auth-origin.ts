const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

export default defineEventHandler((event) => {
  if (!MUTATING_METHODS.has(event.method)) return
  if (!event.path.startsWith('/api/')) return

  const origin = getRequestHeader(event, 'origin')
  if (!origin) return // Non-browser clients; session cookies are SameSite + sealed.

  let originValue: string
  try {
    originValue = new URL(origin).origin
  }
  catch {
    throw createError({ statusCode: 403, statusMessage: 'Invalid request origin' })
  }

  const trustedOrigins = new Set<string>([getRequestURL(event).origin])
  const configuredSiteUrl = process.env.NUXT_PUBLIC_SITE_URL
  if (configuredSiteUrl) {
    try { trustedOrigins.add(new URL(configuredSiteUrl).origin) } catch { /* ignore invalid optional env */ }
  }

  const extraOrigins = (process.env.TRUSTED_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean)
  for (const extraOrigin of extraOrigins) {
    try { trustedOrigins.add(new URL(extraOrigin).origin) } catch { /* ignore invalid optional env */ }
  }

  if (!trustedOrigins.has(originValue)) {
    throw createError({ statusCode: 403, statusMessage: 'Untrusted request origin' })
  }
})
