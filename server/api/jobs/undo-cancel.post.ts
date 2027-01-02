import { and, eq, inArray } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, quotes } from '../../db/schema'
import { asUserId } from '../../utils/verification'
import { enforceRateLimit } from '../../utils/rate-limit'

const schema = z.object({ jobId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'customer') throw createError({ statusCode: 403, statusMessage: 'Customer account required.' })
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'job-undo-cancel', String(userId), 30, 60 * 60)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid job.' })

  const db = useDb()
  const [job] = await db.select({ id: jobs.id, userId: jobs.userId, status: jobs.status, isDisabled: jobs.isDisabled, cancelledAt: jobs.cancelledAt }).from(jobs).where(eq(jobs.id, parsed.data.jobId)).limit(1)
  if (!job || job.userId !== userId) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })
  if (job.isDisabled) throw createError({ statusCode: 403, statusMessage: 'This job post has been disabled by an admin.' })
  if (job.status !== 'cancelled') throw createError({ statusCode: 409, statusMessage: 'Only cancelled jobs can be restored.' })
  const cancelledAt = job.cancelledAt ? new Date(job.cancelledAt).getTime() : 0
  const tenMinutesMs = 10 * 60 * 1000
  if (!cancelledAt || Date.now() - cancelledAt > tenMinutesMs) {
    throw createError({ statusCode: 409, statusMessage: 'This cancelled job can no longer be restored. Undo is available for 10 minutes after cancellation.' })
  }

  const existingQuotes = await db.select({ id: quotes.id, status: quotes.status }).from(quotes).where(eq(quotes.jobId, job.id)).limit(20)
  const hasActiveQuote = existingQuotes.some(q => q.status === 'pending' || q.status === 'accepted')
  const nextStatus = hasActiveQuote ? 'quoted' : 'active'

  await db.update(jobs).set({ status: nextStatus, cancelledAt: null }).where(and(eq(jobs.id, job.id), eq(jobs.status, 'cancelled')))

  const { recordJobEvent } = await import('../../utils/job-events')
  await recordJobEvent({ jobId: job.id, actorUserId: userId, type: 'job_restored', fromStatus: 'cancelled', toStatus: nextStatus, note: 'Customer restored cancelled job within 10-minute undo window' }).catch(() => null)
  return { ok: true, status: nextStatus }
})
