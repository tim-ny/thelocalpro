import { createHash } from 'node:crypto'
import { eq, sql } from 'drizzle-orm'
import { useDb } from '../db'
import { authRateLimits } from '../db/schema'

function digest(value: string): string { return createHash('sha256').update(value, 'utf8').digest('hex') }

export function rateLimitKey(scope: string, ...parts: string[]): string {
  return `${scope}:${parts.map(part => digest(part)).join(':')}`.slice(0, 255)
}

export function clientIp(event: Parameters<typeof getRequestIP>[0]): string {
  const direct = getRequestIP(event, { xForwardedFor: true })
  if (direct) return direct

  const forwarded = getRequestHeader(event, 'x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || getRequestHeader(event, 'x-real-ip') || 'unknown'
}

export interface RateLimitResult { allowed: boolean; retryAfterSeconds: number }

export async function checkRateLimit(key: string, maxAttempts: number, windowSeconds: number): Promise<RateLimitResult> {
  const db = useDb()
  const rows = await db.execute(sql`
    INSERT INTO auth_rate_limits (key, attempts, window_started_at, expires_at, created_at, updated_at)
    VALUES (${key}, 1, now(), now() + (${windowSeconds}::int * interval '1 second'), now(), now())
    ON CONFLICT (key) DO UPDATE SET
      attempts = CASE WHEN auth_rate_limits.expires_at <= now() THEN 1 ELSE auth_rate_limits.attempts + 1 END,
      window_started_at = CASE WHEN auth_rate_limits.expires_at <= now() THEN now() ELSE auth_rate_limits.window_started_at END,
      expires_at = CASE WHEN auth_rate_limits.expires_at <= now() THEN now() + (${windowSeconds}::int * interval '1 second') ELSE auth_rate_limits.expires_at END,
      updated_at = now()
    RETURNING attempts, expires_at
  `)

  const row = rows[0] as { attempts?: number | string; expires_at?: string | Date } | undefined
  const attempts = Number(row?.attempts ?? maxAttempts + 1)
  const expiresAtMs = row?.expires_at ? new Date(row.expires_at).getTime() : Date.now() + windowSeconds * 1000
  const retryAfterSeconds = Math.max(1, Math.ceil((expiresAtMs - Date.now()) / 1000))

  return { allowed: attempts <= maxAttempts, retryAfterSeconds }
}

export async function clearRateLimit(key: string): Promise<void> {
  const db = useDb()
  await db.delete(authRateLimits).where(eq(authRateLimits.key, key))
}

export async function enforceRateLimit(
  event: Parameters<typeof getRequestIP>[0],
  scope: string,
  identifier: string,
  maxAttempts: number,
  windowSeconds: number,
): Promise<string> {
  const key = rateLimitKey(scope, identifier)
  const result = await checkRateLimit(key, maxAttempts, windowSeconds)

  if (!result.allowed) {
    setHeader(event, 'Retry-After', result.retryAfterSeconds)
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many attempts. Please try again later.',
      data: { retryAfterSeconds: result.retryAfterSeconds },
    })
  }

  return key
}
