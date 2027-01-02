import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../../db'
import { jobs, quotes } from '../../../db/schema'
import { requireBusinessSession } from '../../../utils/business-access'
import { createNotification } from '../../../utils/notifications'
import { enforceRateLimit } from '../../../utils/rate-limit'

const schema = z.object({ jobId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const { userId } = await requireBusinessSession(event, 'manage_jobs')
  await enforceRateLimit(event, 'pro-job-complete', String(userId), 30, 60 * 60)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid job.' })

  const db = useDb()
  const [row] = await db
    .select({ jobId: jobs.id, jobStatus: jobs.status, jobTitle: jobs.title, customerId: jobs.userId, quoteStatus: quotes.status, customerCompletedAt: jobs.customerCompletedAt, proCompletedAt: jobs.proCompletedAt, isDisabled: jobs.isDisabled })
    .from(jobs)
    .innerJoin(quotes, and(eq(quotes.jobId, jobs.id), eq(quotes.proId, userId)))
    .where(eq(jobs.id, parsed.data.jobId))
    .limit(1)

  if (!row) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })
  if (row.isDisabled) throw createError({ statusCode: 403, statusMessage: 'This job post has been disabled by an admin.' })
  if (row.quoteStatus !== 'accepted' || (row.jobStatus !== 'in_progress' && row.jobStatus !== 'completed')) {
    throw createError({ statusCode: 409, statusMessage: 'Only accepted in-progress jobs can be marked completed.' })
  }
  if (row.customerCompletedAt && row.proCompletedAt) return { ok: true, status: 'completed' }

  const now = new Date()
  const bothDone = Boolean(row.customerCompletedAt)
  await db.update(jobs).set({ proCompletedAt: now, ...(bothDone ? { status: 'completed' as const } : {}) }).where(eq(jobs.id, row.jobId))

  const { recordJobEvent } = await import('../../../utils/job-events')
  if (bothDone) {
    await createNotification({ userId: row.customerId, type: 'job_completed', title: 'Job completed', body: `"${row.jobTitle}" is now completed by both parties. You can leave a rating.`, href: '/job-history' }).catch(() => null)
    await recordJobEvent({ jobId: row.jobId, actorUserId: userId, type: 'job_completed', fromStatus: row.jobStatus, toStatus: 'completed', note: 'Pro confirmed completion (both parties confirmed)' })
    return { ok: true, status: 'completed' }
  }

  await createNotification({ userId: row.customerId, type: 'job_completion_requested', title: 'Completion confirmation requested', body: `The pro marked "${row.jobTitle}" as completed. Confirm completion to finalize the job.`, href: '/job-history' }).catch(() => null)
  await recordJobEvent({ jobId: row.jobId, actorUserId: userId, type: 'job_completion_requested', fromStatus: row.jobStatus, toStatus: row.jobStatus, note: 'Pro confirmed completion; waiting for customer confirmation' })
  return { ok: true, status: 'waiting_for_customer' }
})
