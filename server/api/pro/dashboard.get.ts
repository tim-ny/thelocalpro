import { and, desc, eq, inArray, ne, sql } from 'drizzle-orm'
import { useDb } from '../../db'
import { jobs, locations, messages, quotes, spProfiles, users, workCategories } from '../../db/schema'
import { asUserId } from '../../utils/verification'

function safeJsonNumberArray(value: string | null | undefined): number[] {
  try { const parsed = JSON.parse(value || '[]'); return Array.isArray(parsed) ? parsed.filter((v) => Number.isInteger(v)) : [] } catch { return [] }
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRad = (v: number) => v * Math.PI / 180
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'pro') throw createError({ statusCode: 403, statusMessage: 'Pro account required.' })
  const userId = asUserId(session.user.id)
  const db = useDb()

  const [user] = await db.select({ id: users.id, name: users.name, email: users.email }).from(users).where(eq(users.id, userId)).limit(1)
  if (!user) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  const [profile] = await db.select().from(spProfiles).where(eq(spProfiles.userId, userId)).limit(1)

  let category: { id: number; name: string; slug: string } | null = null
  let serviceAreaNames: string[] = []
  let businessCoords: { lat: number; lng: number } | null = null
  if (profile?.categoryId) {
    category = (await db.select({ id: workCategories.id, name: workCategories.name, slug: workCategories.slug }).from(workCategories).where(eq(workCategories.id, profile.categoryId)).limit(1))[0] || null
  }
  if (profile?.locationId) {
    const loc = (await db.select({ latitude: locations.latitude, longitude: locations.longitude }).from(locations).where(eq(locations.id, profile.locationId)).limit(1))[0]
    if (loc) businessCoords = { lat: Number(loc.latitude), lng: Number(loc.longitude) }
  }
  const areaIds = safeJsonNumberArray(profile?.serviceAreaLocationIds)
  if (areaIds.length) {
    const areas = await db.select({ name: locations.name }).from(locations).where(inArray(locations.id, areaIds))
    serviceAreaNames = areas.map(a => a.name)
  }
  const allowedLocations = [...new Set([profile?.location, ...serviceAreaNames].filter(Boolean) as string[])]
  const radiusKm = profile?.serviceRadiusKm ?? 5

  let eligibleJobs: any[] = []
  if (category) {
    const candidates = await db
      .select({
        id: jobs.id, title: jobs.title, category: jobs.category, description: jobs.description, location: jobs.location,
        budgetMin: jobs.budgetMin, budgetMax: jobs.budgetMax, preferredTiming: jobs.preferredTiming, status: jobs.status, createdAt: jobs.createdAt, updatedAt: jobs.updatedAt,
      })
      .from(jobs)
      .where(and(eq(jobs.status, 'active'), eq(jobs.category, category.slug), ne(jobs.userId, userId)))
      .orderBy(desc(jobs.createdAt))
      .limit(100)

    if (businessCoords) {
      // Radius-first check: resolve job location coords by name.
      const names = [...new Set(candidates.map(c => c.location).filter(Boolean) as string[])]
      const locRows = names.length ? await db.select({ name: locations.name, latitude: locations.latitude, longitude: locations.longitude }).from(locations).where(inArray(locations.name, names)) : []
      const coordMap = new Map(locRows.map(l => [l.name, { lat: Number(l.latitude), lng: Number(l.longitude) }]))
      eligibleJobs = candidates.filter((job) => {
        const coords = job.location ? coordMap.get(job.location) : undefined
        if (!coords) {
          // Fallback to explicit service area names if we can't resolve coords.
          return allowedLocations.includes(job.location || '')
        }
        return haversineKm(businessCoords!.lat, businessCoords!.lng, coords.lat, coords.lng) <= radiusKm
      }).slice(0, 50)
    } else {
      eligibleJobs = candidates.filter(job => allowedLocations.includes(job.location || '')).slice(0, 50)
    }
  }

  const proQuotes = await db.select({ jobId: quotes.jobId, status: quotes.status }).from(quotes).where(eq(quotes.proId, userId))
  const quotedJobIds = proQuotes.filter(q => q.status === 'pending' || q.status === 'accepted').map(q => q.jobId)
  const allJobIds = [...new Set(quotedJobIds)]

  let quotedJobs: any[] = []
  let inProgressJobs: any[] = []
  if (allJobIds.length) {
    const rows = await db.select().from(jobs).where(inArray(jobs.id, allJobIds))
    const byId = new Map(rows.map(r => [r.id, r]))
    quotedJobs = quotedJobIds.map(id => byId.get(id)).filter((j): any => !!j && j.status !== 'in_progress' && j.status !== 'completed' && j.status !== 'cancelled')
    inProgressJobs = rows.filter(j => j.status === 'in_progress')
  }

  const recentMessages = await db.select().from(messages).where(eq(messages.recipientId, userId)).orderBy(desc(messages.createdAt)).limit(10)
  const unreadRows = await db.select({ count: sql<number>`count(*)::int` }).from(messages).where(and(eq(messages.recipientId, userId), sql`${messages.readAt} is null`))

  return {
    business: { name: profile?.businessName || 'Your business', logo: profile?.logo || null, location: profile?.location || null, category: category?.name || null, serviceRadiusKm: radiusKm },
    owner: { name: user.name, email: user.email },
    eligibleJobs,
    quotedJobs,
    inProgressJobs,
    recentMessages,
    stats: { eligible: eligibleJobs.length, quoted: quotedJobs.length, inProgress: inProgressJobs.length, unreadMessages: Number(unreadRows[0]?.count ?? 0) },
  }
})
