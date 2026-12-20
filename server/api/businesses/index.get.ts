import { and, desc, eq, ilike, or, sql } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { businesses, reviews, users, workCategories } from '../../db/schema'

const schema = z.object({
  q: z.string().trim().max(120).optional().default(''),
  category: z.string().trim().max(80).optional().default(''),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
})

export default defineEventHandler(async (event) => {
  const parsed = schema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid query.' })
  const { q, category, limit } = parsed.data
  const db = useDb()

  const conditions = []
  if (q) conditions.push(or(ilike(businesses.businessName, `%${q}%`), ilike(businesses.location, `%${q}%`), ilike(businesses.description, `%${q}%`)))
  if (category) conditions.push(eq(workCategories.slug, category))

  const ratingSq = db.select({
    proId: reviews.proId,
    avgRating: sql<number>`avg(${reviews.rating})`.as('avg_rating'),
    reviewCount: sql<number>`count(*)::int`.as('review_count'),
  }).from(reviews).groupBy(reviews.proId).as('r')

  const rows = await db.select({
    id: businesses.id,
    name: businesses.businessName,
    description: businesses.description,
    location: businesses.location,
    logo: businesses.logo,
    category: workCategories.name,
    categorySlug: workCategories.slug,
    avgRating: ratingSq.avgRating,
    reviewCount: ratingSq.reviewCount,
  }).from(businesses)
    .leftJoin(workCategories, eq(businesses.categoryId, workCategories.id))
    .leftJoin(users, eq(businesses.userId, users.id))
    .leftJoin(ratingSq, eq(ratingSq.proId, users.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(businesses.createdAt))
    .limit(limit)

  return { businesses: rows.map(r => ({ ...r, avgRating: r.avgRating ? Number(r.avgRating) : null, reviewCount: r.reviewCount ?? 0 })) }
})
