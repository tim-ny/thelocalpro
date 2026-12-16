import { and, eq, inArray, isNotNull } from 'drizzle-orm'
import { useDb } from '../db'
import { businesses, jobMatches, jobs, locations, workCategories } from '../db/schema'

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toRad = (v: number) => v * Math.PI / 180
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

type JobForMatch = {
  id: number
  userId: number
  category: string | null
  location: string | null
  status: string
}

export async function matchJobToBusinesses(jobId: number) {
  const db = useDb()
  const [job] = await db.select({
    id: jobs.id,
    userId: jobs.userId,
    category: jobs.category,
    location: jobs.location,
    status: jobs.status,
  }).from(jobs).where(eq(jobs.id, jobId)).limit(1)

  if (!job || job.status !== 'active') return { matched: 0 }
  return matchJobRecordToBusinesses(job)
}

export async function matchJobRecordToBusinesses(job: JobForMatch) {
  const db = useDb()
  if (job.status !== 'active' || !job.category) return { matched: 0 }

  // Resolve job category slug -> category id
  const [category] = await db.select({ id: workCategories.id, slug: workCategories.slug })
    .from(workCategories)
    .where(eq(workCategories.slug, job.category))
    .limit(1)

  if (!category) return { matched: 0 }

  // Candidate businesses: onboarded, same category, not same owner
  const candidates = await db.select({
    id: businesses.id,
    userId: businesses.userId,
    locationId: businesses.locationId,
    location: businesses.location,
    serviceRadiusKm: businesses.serviceRadiusKm,
    categoryId: businesses.categoryId,
    onboardingCompletedAt: businesses.onboardingCompletedAt,
  }).from(businesses).where(and(eq(businesses.categoryId, category.id), isNotNull(businesses.onboardingCompletedAt)))

  if (!candidates.length) return { matched: 0 }

  // Resolve coords for job location
  let jobCoords: { lat: number; lng: number } | null = null
  if (job.location) {
    const [jobLoc] = await db.select({ latitude: locations.latitude, longitude: locations.longitude })
      .from(locations).where(eq(locations.name, job.location)).limit(1)
    if (jobLoc) jobCoords = { lat: Number(jobLoc.latitude), lng: Number(jobLoc.longitude) }
  }

  // Resolve business coords in batch
  const businessLocationIds = [...new Set(candidates.map(c => c.locationId).filter((v): v is number => typeof v === 'number'))]
  const locRows = businessLocationIds.length
    ? await db.select({ id: locations.id, latitude: locations.latitude, longitude: locations.longitude }).from(locations).where(inArray(locations.id, businessLocationIds))
    : []
  const locMap = new Map(locRows.map(l => [l.id, { lat: Number(l.latitude), lng: Number(l.longitude) }]))

  const matches: { jobId: number; businessId: number; distanceKm: number | null; score: number }[] = []

  for (const biz of candidates) {
    if (biz.userId === job.userId) continue // don't match owner's own job

    const radiusKm = biz.serviceRadiusKm ?? 5
    const bizCoords = biz.locationId ? locMap.get(biz.locationId) : undefined

    let distanceKm: number | null = null
    let eligible = false

    if (jobCoords && bizCoords) {
      distanceKm = Math.round(haversineKm(bizCoords.lat, bizCoords.lng, jobCoords.lat, jobCoords.lng) * 10) / 10
      eligible = distanceKm <= radiusKm
    } else {
      // Fallback: exact location name match
      eligible = !!job.location && !!biz.location && job.location === biz.location
      distanceKm = eligible ? 0 : null
    }

    if (!eligible) continue

    const distanceScore = distanceKm == null ? 0 : Math.max(0, Math.round(100 - distanceKm))
    const score = 100 + distanceScore // base 100 for category+radius match
    matches.push({ jobId: job.id, businessId: biz.id, distanceKm: distanceKm == null ? null : Math.round(distanceKm), score })
  }

  if (!matches.length) return { matched: 0 }

  // Replace matches for this job (idempotent)
  await db.delete(jobMatches).where(eq(jobMatches.jobId, job.id))
  await db.insert(jobMatches).values(matches)

  return { matched: matches.length }
}
