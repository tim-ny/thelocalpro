import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../db'
import { jobs, quotes, reviews } from '../db/schema'
import { asUserId } from '../utils/verification'
import { enforceRateLimit } from '../utils/rate-limit'

const schema = z.object({
  jobId: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).optional().or(z.literal('')),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'customer') throw createError({ statusCode: 403, statusMessage: 'Customer account required.' })
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'review-create', String(userId), 10, 60 * 60)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid review.' })

  const db = useDb()
  const [job] = await db.select({ id: jobs.id, userId: jobs.userId, status: jobs.status, customerCompletedAt: jobs.customerCompletedAt, proCompletedAt: jobs.proCompletedAt }).from(jobs).where(eq(jobs.id, parsed.data.jobId)).limit(1)
  if (!job || job.userId !== userId) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })
  if (job.status !== 'completed' || !job.customerCompletedAt || !job.proCompletedAt) throw createError({ statusCode: 409, statusMessage: 'You can only review jobs completed by both parties.' })

  const [acceptedQuote] = await db.select({ proId: quotes.proId }).from(quotes).where(and(eq(quotes.jobId, job.id), eq(quotes.status, 'accepted'))).limit(1)
  if (!acceptedQuote) throw createError({ statusCode: 409, statusMessage: 'No accepted pro found for this job.' })

  const [existing] = await db.select({ id: reviews.id }).from(reviews).where(eq(reviews.jobId, job.id)).limit(1)
  if (existing) throw createError({ statusCode: 409, statusMessage: 'This job has already been reviewed.' })

  await db.insert(reviews).values({
    jobId: job.id,
    customerId: userId,
    proId: acceptedQuote.proId,
    rating: parsed.data.rating,
    comment: parsed.data.comment?.trim() || null,
  })

  return { ok: true }
})
