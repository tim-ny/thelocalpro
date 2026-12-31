import { desc, eq, sql } from 'drizzle-orm'
import { useDb } from '../../../db'
import { customerReviews, jobs, users } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (!session?.user?.id) throw createError({ statusCode: 401, statusMessage: 'Sign in required.' })
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid customer.' })
  const db = useDb()

  const [customer] = await db.select({ id: users.id, name: users.name, location: users.location, createdAt: users.createdAt }).from(users).where(eq(users.id, id)).limit(1)
  if (!customer) throw createError({ statusCode: 404, statusMessage: 'Customer not found.' })

  const [stats] = await db.select({
    avgRating: sql<number>`avg(${customerReviews.rating})`,
    reviewCount: sql<number>`count(*)::int`,
  }).from(customerReviews).where(eq(customerReviews.customerId, id))

  const [jobStats] = await db.select({ postedJobs: sql<number>`count(*)::int` }).from(jobs).where(eq(jobs.userId, id))

  const recentReviews = await db.select({ id: customerReviews.id, rating: customerReviews.rating, comment: customerReviews.comment, createdAt: customerReviews.createdAt })
    .from(customerReviews).where(eq(customerReviews.customerId, id)).orderBy(desc(customerReviews.createdAt)).limit(10)

  return {
    customer: {
      id: customer.id,
      name: customer.name,
      location: customer.location,
      memberSince: customer.createdAt.toISOString(),
      avgRating: stats?.avgRating ? Number(stats.avgRating) : null,
      reviewCount: stats?.reviewCount ?? 0,
      postedJobs: Number(jobStats?.postedJobs ?? 0),
      reviews: recentReviews.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })),
    }
  }
})
