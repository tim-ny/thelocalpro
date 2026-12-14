import { asc, ilike, or, sql } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../db'
import { locations } from '../db/schema'

const querySchema = z.object({
  q: z.string().trim().max(120).optional().default(''),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  limit: z.coerce.number().int().min(1).max(20).optional().default(8),
})

export default defineEventHandler(async (event) => {
  const parsed = querySchema.safeParse(getQuery(event))
  if (!parsed.success) {
    throw createError({ statusCode: 422, statusMessage: 'Invalid location query.' })
  }

  const { q, lat, lng, limit } = parsed.data
  const db = useDb()

  if (typeof lat === 'number' && typeof lng === 'number') {
    const distance = sql<number>`((CAST(${locations.latitude} AS double precision) - ${lat}) * (CAST(${locations.latitude} AS double precision) - ${lat}) + (CAST(${locations.longitude} AS double precision) - ${lng}) * (CAST(${locations.longitude} AS double precision) - ${lng}))`
    const rows = await db
      .select({
        id: locations.id,
        name: locations.name,
        city: locations.city,
        region: locations.region,
        country: locations.country,
        countryCode: locations.countryCode,
        latitude: locations.latitude,
        longitude: locations.longitude,
      })
      .from(locations)
      .orderBy(asc(distance))
      .limit(limit)
    return { locations: rows }
  }

  const query = q.trim()
  const rows = await db
    .select({
      id: locations.id,
      name: locations.name,
      city: locations.city,
      region: locations.region,
      country: locations.country,
      countryCode: locations.countryCode,
      latitude: locations.latitude,
      longitude: locations.longitude,
    })
    .from(locations)
    .where(query ? or(ilike(locations.name, `%${query}%`), ilike(locations.city, `%${query}%`), ilike(locations.country, `%${query}%`)) : undefined)
    .orderBy(asc(locations.name))
    .limit(limit)

  return { locations: rows }
})
