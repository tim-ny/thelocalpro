import { desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { bookings, jobs, quotes } from '../../db/schema'
import { asUserId } from '../../utils/verification'

const schema = z.object({ jobId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const parsed = schema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid job.' })
  const db = useDb()
  const [job] = await db.select({ id: jobs.id, userId: jobs.userId }).from(jobs).where(eq(jobs.id, parsed.data.jobId)).limit(1)
  if (!job) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })
  if (job.userId !== userId) {
    const rows = await db.select({ proId: quotes.proId }).from(quotes).where(eq(quotes.jobId, job.id))
    if (!rows.some(r => r.proId === userId)) throw createError({ statusCode: 403, statusMessage: 'Access denied.' })
  }
  const rows = await db.select().from(bookings).where(eq(bookings.jobId, job.id)).orderBy(desc(bookings.createdAt)).limit(20)
  return { bookings: rows.map(b => ({ ...b, scheduledAt: b.scheduledAt.toISOString(), createdAt: b.createdAt.toISOString(), updatedAt: b.updatedAt.toISOString() })) }
})
