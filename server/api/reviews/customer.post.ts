import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, quotes, customerReviews } from '../../db/schema'
import { asUserId } from '../../utils/verification'
import { enforceRateLimit } from '../../utils/rate-limit'

const schema = z.object({
  jobId: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).optional().or(z.literal('')),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'business') throw createError({ statusCode: 403, statusMessage: 'Pro account required.' })
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'customer-review-create', String(userId), 10, 60 * 60)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid review.' })

  const db = useDb()
  const [job] = await db.select({ id: jobs.id, userId: jobs.userId, status: jobs.status, customerCompletedAt: jobs.customerCompletedAt, proCompletedAt: jobs.proCompletedAt }).from(jobs).where(eq(jobs.id, parsed.data.jobId)).limit(1)
  if (!job) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })
  if (job.status !== 'completed' || !job.customerCompletedAt || !job.proCompletedAt) throw createError({ statusCode: 409, statusMessage: 'You can only review jobs completed by both parties.' })

  const [acceptedQuote] = await db.select({ proId: quotes.proId }).from(quotes).where(and(eq(quotes.jobId, job.id), eq(quotes.proId, userId), eq(quotes.status, 'accepted'))).limit(1)
  if (!acceptedQuote) throw createError({ statusCode: 403, statusMessage: 'Only the accepted pro can review this customer.' })

  const [existing] = await db.select({ id: customerReviews.id }).from(customerReviews).where(eq(customerReviews.jobId, job.id)).limit(1)
  if (existing) throw createError({ statusCode: 409, statusMessage: 'This customer has already been reviewed for this job.' })

  await db.insert(customerReviews).values({
    jobId: job.id,
    proId: userId,
    customerId: job.userId,
    rating: parsed.data.rating,
    comment: parsed.data.comment?.trim() || null,
  })

  return { ok: true }
})
