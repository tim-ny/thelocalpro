import { and, desc, eq, inArray, sql } from 'drizzle-orm'
import { useDb } from '../../db'
import { businesses, jobs, quotes, reviews, users, workCategories, workServices } from '../../db/schema'

export default defineEventHandler(async (event) => {
  const raw = String(getRouterParam(event, 'id') || '').trim()
  const asId = Number(raw)
  const byId = Number.isInteger(asId) && asId > 0
  if (!raw) throw createError({ statusCode: 400, statusMessage: 'Invalid business.' })
  const db = useDb()

  const [biz] = await db.select({
    id: businesses.id,
    slug: businesses.slug,
    name: businesses.businessName,
    description: businesses.description,
    location: businesses.location,
    logo: businesses.logo,
    coverImage: businesses.coverImage,
    website: businesses.website,
    businessEmail: businesses.businessEmail,
    phone: businesses.ownerPhone,
    yearsExperience: businesses.yearsInBusiness,
    serviceRadiusKm: businesses.serviceRadiusKm,
    serviceIds: businesses.serviceIds,
    userId: businesses.userId,
    verificationStatus: businesses.verificationStatus,
    backgroundCheckStatus: businesses.backgroundCheckStatus,
    licenseNumber: businesses.licenseNumber,
    insuranceProvider: businesses.insuranceProvider,
    category: workCategories.name,
    categorySlug: workCategories.slug,
  }).from(businesses)
    .leftJoin(workCategories, eq(businesses.categoryId, workCategories.id))
    .where(byId ? eq(businesses.id, asId) : eq(businesses.slug, raw))
    .limit(1)

  if (!biz) throw createError({ statusCode: 404, statusMessage: 'Business not found.' })

  const ratingRows = await db.select({
    avgRating: sql<number>`avg(${reviews.rating})`,
    reviewCount: sql<number>`count(*)::int`,
  }).from(reviews).where(eq(reviews.proId, biz.userId))

  const reviewRows = await db.select({
    id: reviews.id,
    rating: reviews.rating,
    comment: reviews.comment,
    createdAt: reviews.createdAt,
    customerName: users.name,
  }).from(reviews)
    .innerJoin(users, eq(reviews.customerId, users.id))
    .where(eq(reviews.proId, biz.userId))
    .orderBy(desc(reviews.createdAt))
    .limit(20)

  const completedRows = await db.select({ count: sql<number>`count(*)::int` }).from(quotes)
    .innerJoin(jobs, eq(quotes.jobId, jobs.id))
    .where(and(eq(quotes.proId, biz.userId), eq(quotes.status, 'accepted'), eq(jobs.status, 'completed')))

  let serviceNames: string[] = []
  try {
    const ids = JSON.parse(biz.serviceIds || '[]') as number[]
    const valid = ids.filter((n) => Number.isInteger(n) && n > 0)
    if (valid.length) {
      const svcRows = await db.select({ name: workServices.name }).from(workServices).where(inArray(workServices.id, valid)).limit(20)
      serviceNames = svcRows.map(s => s.name)
    }
  } catch { /* ignore */ }

  return {
    business: {
      ...biz,
      serviceNames,
      completedJobs: completedRows[0]?.count ?? 0,
      avgRating: ratingRows[0]?.avgRating ? Number(ratingRows[0].avgRating) : null,
      reviewCount: ratingRows[0]?.reviewCount ?? 0,
      reviews: reviewRows.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })),
    },
  }
})
