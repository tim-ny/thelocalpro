import { asc, ilike, or, sql } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../db'
import { locations } from '../db/schema'

const querySchema = z.object({
  q: z.string().trim().max(120).optional().default(''),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  limit: z.coerce.number().int().min(1).max(200).optional().default(20),
})

type CacheEntry = { expiresAt: number; data: unknown }
const cache = new Map<string, CacheEntry>()
const TTL_MS = 60_000

function getCache(key: string): unknown | null {
  const hit = cache.get(key)
  if (!hit) return null
  if (hit.expiresAt < Date.now()) { cache.delete(key); return null }
  return hit.data
}
function setCache(key: string, data: unknown) {
  cache.set(key, { expiresAt: Date.now() + TTL_MS, data })
  if (cache.size > 200) {
    const now = Date.now()
    for (const [k, v] of cache) if (v.expiresAt < now) cache.delete(k)
  }
}

export default defineEventHandler(async (event) => {
  const parsed = querySchema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid location query.' })

  const { q, lat, lng, limit } = parsed.data
  const query = q.trim()
  const cacheKey = JSON.stringify({ q: query.toLowerCase(), lat, lng, limit })
  const cached = getCache(cacheKey)
  if (cached) return cached

  const db = useDb()
  let rows
  if (typeof lat === 'number' && typeof lng === 'number') {
    const distance = sql<number>`((CAST(${locations.latitude} AS double precision) - ${lat}) * (CAST(${locations.latitude} AS double precision) - ${lat}) + (CAST(${locations.longitude} AS double precision) - ${lng}) * (CAST(${locations.longitude} AS double precision) - ${lng}))`
    rows = await db.select().from(locations).orderBy(asc(distance)).limit(limit)
  } else {
    rows = await db
      .select()
      .from(locations)
      .where(query ? or(ilike(locations.name, `%${query}%`), ilike(locations.town, `%${query}%`), ilike(locations.postcode, `%${query}%`), ilike(locations.region, `%${query}%`)) : undefined)
      .orderBy(asc(locations.name))
      .limit(limit)
  }

  const payload = { locations: rows }
  setCache(cacheKey, payload)
  return payload
})
