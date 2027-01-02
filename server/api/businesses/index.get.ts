import { and, desc, eq, ilike, or, sql } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { businesses, jobs, quotes, reviews, users, workCategories } from '../../db/schema'

const schema = z.object({
  q: z.string().trim().max(120).optional().default(''),
  location: z.string().trim().max(120).optional().default(''),
  category: z.string().trim().max(80).optional().default(''),
  verifiedOnly: z.coerce.boolean().optional().default(false),
  minRating: z.coerce.number().min(0).max(5).optional().default(0),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
})

export default defineEventHandler(async (event) => {
  const parsed = schema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid query.' })
  const { q, location, category, verifiedOnly, minRating, limit } = parsed.data
  const db = useDb()

  const hasFilter = Boolean(q || location || category || verifiedOnly || minRating > 0)

  const conditions = [eq(businesses.isDisabled, false)]
  if (q) conditions.push(or(ilike(businesses.businessName, `%${q}%`), ilike(businesses.description, `%${q}%`), ilike(workCategories.name, `%${q}%`)))
  if (location) conditions.push(ilike(businesses.location, `%${location}%`))
  if (category) conditions.push(eq(workCategories.slug, category))
  if (verifiedOnly) conditions.push(eq(businesses.verificationStatus, 'verified'))

  const ratingSq = db.select({
    proId: reviews.proId,
    avgRating: sql<number>`avg(${reviews.rating})`.as('avg_rating'),
    reviewCount: sql<number>`count(*)::int`.as('review_count'),
  }).from(reviews).groupBy(reviews.proId).as('r')

  const completedSq = db.select({
    proId: quotes.proId,
    completedJobs: sql<number>`count(*)::int`.as('completed_jobs'),
  }).from(quotes).innerJoin(jobs, and(eq(quotes.jobId, jobs.id), eq(quotes.status, 'accepted'), eq(jobs.status, 'completed'))).groupBy(quotes.proId).as('cj')

  const rows = await db.select({
    id: businesses.id,
    slug: businesses.slug,
    name: businesses.businessName,
    description: businesses.description,
    location: businesses.location,
    logo: businesses.logo,
    category: workCategories.name,
    categorySlug: workCategories.slug,
    verificationStatus: businesses.verificationStatus,
    avgRating: ratingSq.avgRating,
    reviewCount: ratingSq.reviewCount,
    completedJobs: completedSq.completedJobs,
  }).from(businesses)
    .leftJoin(workCategories, eq(businesses.categoryId, workCategories.id))
    .leftJoin(users, eq(businesses.userId, users.id))
    .leftJoin(ratingSq, eq(ratingSq.proId, users.id))
    .leftJoin(completedSq, eq(completedSq.proId, users.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(businesses.createdAt))
    .limit(limit)

  return {
    businesses: rows
      .map(r => ({ ...r, avgRating: r.avgRating ? Number(r.avgRating) : null, reviewCount: r.reviewCount ?? 0, completedJobs: r.completedJobs ?? 0 }))
      .filter(r => minRating <= 0 || (r.avgRating ?? 0) >= minRating),
  }
})
