import { and, eq, inArray } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs } from '../../db/schema'
import { asUserId } from '../../utils/verification'

const schema = z.object({ jobId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'customer') throw createError({ statusCode: 403, statusMessage: 'Customer account required.' })
  const userId = asUserId(session.user.id)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid job.' })

  const db = useDb()
  const [job] = await db.select({ id: jobs.id, userId: jobs.userId, status: jobs.status }).from(jobs).where(eq(jobs.id, parsed.data.jobId)).limit(1)
  if (!job || job.userId !== userId) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })
  if (!['active', 'quoted'].includes(job.status)) throw createError({ statusCode: 409, statusMessage: 'Only active or quoted jobs can be cancelled.' })

  await db.update(jobs).set({ status: 'cancelled' }).where(and(eq(jobs.id, job.id), inArray(jobs.status, ['active', 'quoted'])))
  return { ok: true }
})
