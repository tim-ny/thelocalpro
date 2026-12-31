import { desc, eq, ilike, or, sql } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { customerReviews, jobs, reviews, users } from '../../../db/schema'

const schema = z.object({ q: z.string().optional().default(''), limit: z.coerce.number().int().min(1).max(500).optional().default(200) })

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const parsed = schema.safeParse(getQuery(event))
  const q = parsed.success ? parsed.data.q : ''
  const limit = parsed.success ? parsed.data.limit : 200
  const db = useDb()
  const like = `%${q}%`

  const proReviews = await db.select({
    id: reviews.id,
    type: sql<string>`'pro_review'`,
    jobId: reviews.jobId,
    rating: reviews.rating,
    comment: reviews.comment,
    createdAt: reviews.createdAt,
    reviewerName: users.name,
    reviewerEmail: users.email,
    subjectName: sql<string | null>`(select u.name from users u where u.id = ${reviews.proId} limit 1)`,
    subjectEmail: sql<string | null>`(select u.email from users u where u.id = ${reviews.proId} limit 1)`,
    jobTitle: jobs.title,
  }).from(reviews)
    .innerJoin(users, eq(reviews.customerId, users.id))
    .leftJoin(jobs, eq(reviews.jobId, jobs.id))
    .where(q ? or(ilike(users.name, like), ilike(users.email, like), ilike(jobs.title, like)) : undefined)
    .orderBy(desc(reviews.createdAt)).limit(limit)

  const custReviews = await db.select({
    id: customerReviews.id,
    type: sql<string>`'customer_review'`,
    jobId: customerReviews.jobId,
    rating: customerReviews.rating,
    comment: customerReviews.comment,
    createdAt: customerReviews.createdAt,
    reviewerName: users.name,
    reviewerEmail: users.email,
    subjectName: sql<string | null>`(select u.name from users u where u.id = ${customerReviews.customerId} limit 1)`,
    subjectEmail: sql<string | null>`(select u.email from users u where u.id = ${customerReviews.customerId} limit 1)`,
    jobTitle: jobs.title,
  }).from(customerReviews)
    .innerJoin(users, eq(customerReviews.proId, users.id))
    .leftJoin(jobs, eq(customerReviews.jobId, jobs.id))
    .where(q ? or(ilike(users.name, like), ilike(users.email, like), ilike(jobs.title, like)) : undefined)
    .orderBy(desc(customerReviews.createdAt)).limit(limit)

  const all = [...proReviews, ...custReviews]
    .sort((a,b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, limit)
    .map(r => ({ ...r, createdAt: r.createdAt.toISOString() }))

  return { reviews: all }
})
