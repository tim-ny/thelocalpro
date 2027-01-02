import { and, eq } from 'drizzle-orm'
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
  await enforceRateLimit(event, 'job-complete', String(userId), 30, 60 * 60)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid job.' })

  const db = useDb()
  const [job] = await db.select({ id: jobs.id, userId: jobs.userId, status: jobs.status, title: jobs.title, customerCompletedAt: jobs.customerCompletedAt, proCompletedAt: jobs.proCompletedAt, isDisabled: jobs.isDisabled }).from(jobs).where(eq(jobs.id, parsed.data.jobId)).limit(1)
  if (!job || job.userId !== userId) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })
  if (job.isDisabled) throw createError({ statusCode: 403, statusMessage: 'This job post has been disabled by an admin.' })
  if (job.status !== 'in_progress' && job.status !== 'completed') throw createError({ statusCode: 409, statusMessage: 'Only in-progress jobs can be marked completed.' })
  if (job.customerCompletedAt && job.proCompletedAt) return { ok: true, status: 'completed' }

  const now = new Date()
  const bothDone = Boolean(job.proCompletedAt)
  await db.update(jobs).set({ customerCompletedAt: now, ...(bothDone ? { status: 'completed' as const } : {}) }).where(eq(jobs.id, job.id))

  const accepted = await db.select({ proId: quotes.proId }).from(quotes).where(and(eq(quotes.jobId, job.id), eq(quotes.status, 'accepted')))
  const { recordJobEvent } = await import('../../utils/job-events')

  if (bothDone) {
    for (const q of accepted) {
      await createNotification({ userId: q.proId, type: 'job_completed', title: 'Job completed', body: `"${job.title}" is now completed by both parties. You can leave a rating.`, href: '/pro/in-progress' }).catch(() => null)
    }
    await recordJobEvent({ jobId: job.id, actorUserId: userId, type: 'job_completed', fromStatus: job.status, toStatus: 'completed', note: 'Customer confirmed completion (both parties confirmed)' })
    return { ok: true, status: 'completed' }
  }

  for (const q of accepted) {
    await createNotification({ userId: q.proId, type: 'job_completion_requested', title: 'Completion confirmation requested', body: `Customer marked "${job.title}" as completed. Confirm completion to finalize the job.`, href: '/pro/in-progress' }).catch(() => null)
  }
  await recordJobEvent({ jobId: job.id, actorUserId: userId, type: 'job_completion_requested', fromStatus: job.status, toStatus: job.status, note: 'Customer confirmed completion; waiting for pro confirmation' })
  return { ok: true, status: 'waiting_for_pro' }
})
