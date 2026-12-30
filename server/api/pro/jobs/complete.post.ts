import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../../db'
import { jobs, quotes } from '../../../db/schema'
import { requireBusinessSession } from '../../../utils/business-access'
import { createNotification } from '../../../utils/notifications'

const schema = z.object({ jobId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const { userId } = await requireBusinessSession(event, 'manage_jobs')
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid job.' })

  const db = useDb()
  const [row] = await db
    .select({ jobId: jobs.id, jobStatus: jobs.status, jobTitle: jobs.title, customerId: jobs.userId, quoteStatus: quotes.status })
    .from(jobs)
    .innerJoin(quotes, and(eq(quotes.jobId, jobs.id), eq(quotes.proId, userId)))
    .where(eq(jobs.id, parsed.data.jobId))
    .limit(1)

  if (!row) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })
  if (row.quoteStatus !== 'accepted' || row.jobStatus !== 'in_progress') {
    throw createError({ statusCode: 409, statusMessage: 'Only accepted in-progress jobs can be marked completed.' })
  }

  await db.update(jobs).set({ status: 'completed' }).where(and(eq(jobs.id, row.jobId), eq(jobs.status, 'in_progress')))

  await createNotification({ userId: row.customerId, type: 'job_completed', title: 'Job marked completed', body: `“${row.jobTitle}” was marked completed by the pro.`, href: '/in-progress-jobs' }).catch(() => null)

  const { recordJobEvent } = await import('../../../utils/job-events')
  await recordJobEvent({ jobId: row.jobId, actorUserId: userId, type: 'job_completed', fromStatus: row.jobStatus, toStatus: 'completed', note: 'Job marked completed by pro' })
  return { ok: true }
})
