import { and, eq, inArray } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, quotes } from '../../db/schema'
import { asUserId } from '../../utils/verification'
import { createNotification } from '../../utils/notifications'
import { enforceRateLimit } from '../../utils/rate-limit'

const schema = z.object({ jobId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'customer') throw createError({ statusCode: 403, statusMessage: 'Customer account required.' })
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'job-cancel', String(userId), 30, 60 * 60)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid job.' })

  const db = useDb()
  const [job] = await db.select({ id: jobs.id, userId: jobs.userId, status: jobs.status, title: jobs.title, isDisabled: jobs.isDisabled }).from(jobs).where(eq(jobs.id, parsed.data.jobId)).limit(1)
  if (!job || job.userId !== userId) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })
  if (job.isDisabled) throw createError({ statusCode: 403, statusMessage: 'This job post has been disabled by an admin.' })
  if (!['active', 'quoted'].includes(job.status)) throw createError({ statusCode: 409, statusMessage: 'Only active or quoted jobs can be cancelled.' })

  await db.update(jobs).set({ status: 'cancelled', cancelledAt: new Date() }).where(and(eq(jobs.id, job.id), inArray(jobs.status, ['active', 'quoted'])))

  const accepted = await db.select({ proId: quotes.proId }).from(quotes).where(and(eq(quotes.jobId, job.id), eq(quotes.status, 'accepted')))
  for (const q of accepted) {
    await createNotification({ userId: q.proId, type: 'job_cancelled', title: 'Job cancelled', body: `“${job.title}” was cancelled by the customer.`, href: '/pro/in-progress' }).catch(() => null)
  }

  const { recordJobEvent } = await import('../../utils/job-events')
  await recordJobEvent({ jobId: job.id, actorUserId: userId, type: "job_cancelled", fromStatus: job.status, toStatus: "cancelled", note: 'Job cancelled by customer' })
  return { ok: true }
})
