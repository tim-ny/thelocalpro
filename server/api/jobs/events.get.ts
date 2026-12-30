import { asc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobEvents, jobs, quotes, users } from '../../db/schema'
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
    const proRows = await db.select({ proId: quotes.proId }).from(quotes).where(eq(quotes.jobId, job.id))
    if (!proRows.some(r => r.proId === userId)) throw createError({ statusCode: 403, statusMessage: 'Access denied.' })
  }
  const rows = await db.select({
    id: jobEvents.id,
    type: jobEvents.type,
    fromStatus: jobEvents.fromStatus,
    toStatus: jobEvents.toStatus,
    note: jobEvents.note,
    createdAt: jobEvents.createdAt,
    actorName: users.name,
  }).from(jobEvents).leftJoin(users, eq(jobEvents.actorUserId, users.id)).where(eq(jobEvents.jobId, job.id)).orderBy(asc(jobEvents.createdAt)).limit(100)
  return { events: rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })) }
})
