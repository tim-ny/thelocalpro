import { and, desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../db'
import { jobs, quotes, reviews } from '../db/schema'
import { asUserId } from '../utils/verification'

const schema = z.object({
  jobId: z.coerce.number().int().positive().optional(),
  proId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const parsed = schema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid query.' })
  const { jobId, proId } = parsed.data
  if (!jobId && !proId) return { reviews: [] }

  const db = useDb()
  if (jobId) {
    const session = await requireUserSession(event)
    const userId = asUserId(session.user.id)
    const [job] = await db.select({ id: jobs.id, userId: jobs.userId }).from(jobs).where(eq(jobs.id, jobId)).limit(1)
    if (!job) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })

    const isOwner = job.userId === userId
    const [acceptedQuote] = await db
      .select({ id: quotes.id })
      .from(quotes)
      .where(and(eq(quotes.jobId, job.id), eq(quotes.proId, userId), eq(quotes.status, 'accepted')))
      .limit(1)

    if (!isOwner && !acceptedQuote) {
      throw createError({ statusCode: 403, statusMessage: 'Access denied.' })
    }

    const rows = await db.select().from(reviews).where(eq(reviews.jobId, jobId)).limit(1)
    return { reviews: rows }
  }

  const rows = await db.select().from(reviews).where(eq(reviews.proId, proId!)).orderBy(desc(reviews.createdAt)).limit(50)
  return { reviews: rows }
})
