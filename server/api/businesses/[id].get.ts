import { desc, eq, sql } from 'drizzle-orm'
import { useDb } from '../../db'
import { businesses, reviews, users, workCategories } from '../../db/schema'

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid business id.' })
  const db = useDb()

  const [biz] = await db.select({
    id: businesses.id,
    name: businesses.businessName,
    description: businesses.description,
    location: businesses.location,
    logo: businesses.logo,
    website: businesses.website,
    yearsExperience: businesses.yearsExperience,
    serviceRadiusKm: businesses.serviceRadiusKm,
    serviceIds: businesses.serviceIds,
    userId: businesses.userId,
    verificationStatus: businesses.verificationStatus,
    category: workCategories.name,
    categorySlug: workCategories.slug,
  }).from(businesses)
    .leftJoin(workCategories, eq(businesses.categoryId, workCategories.id))
    .where(eq(businesses.id, id))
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

  return {
    business: {
      ...biz,
      avgRating: ratingRows[0]?.avgRating ? Number(ratingRows[0].avgRating) : null,
      reviewCount: ratingRows[0]?.reviewCount ?? 0,
      reviews: reviewRows.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })),
    },
  }
})
