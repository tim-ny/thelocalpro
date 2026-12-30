import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, quotes } from '../../db/schema'
import { asUserId } from '../../utils/verification'
import { createNotification } from '../../utils/notifications'

const schema = z.object({ jobId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'customer') throw createError({ statusCode: 403, statusMessage: 'Customer account required.' })
  const userId = asUserId(session.user.id)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid job.' })

  const db = useDb()
  const [job] = await db.select({ id: jobs.id, userId: jobs.userId, status: jobs.status, title: jobs.title }).from(jobs).where(eq(jobs.id, parsed.data.jobId)).limit(1)
  if (!job || job.userId !== userId) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })
  if (job.status !== 'in_progress') throw createError({ statusCode: 409, statusMessage: 'Only in-progress jobs can be marked completed.' })

  await db.update(jobs).set({ status: 'completed' }).where(and(eq(jobs.id, job.id), eq(jobs.status, 'in_progress')))

  const accepted = await db.select({ proId: quotes.proId }).from(quotes).where(and(eq(quotes.jobId, job.id), eq(quotes.status, 'accepted')))
  for (const q of accepted) {
    await createNotification({ userId: q.proId, type: 'job_completed', title: 'Job marked completed', body: `“${job.title}” was marked completed.`, href: '/pro/in-progress' }).catch(() => null)
  }

  const { recordJobEvent } = await import('../../utils/job-events')
  await recordJobEvent({ jobId: job.id, actorUserId: userId, type: "job_completed", fromStatus: job.status, toStatus: "completed", note: 'Job marked completed by customer' })
  return { ok: true }
})
