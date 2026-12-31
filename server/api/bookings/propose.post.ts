import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { bookings, jobs, quotes } from '../../db/schema'
import { requireBusinessSession } from '../../utils/business-access'
import { createNotification } from '../../utils/notifications'
import { enforceRateLimit } from '../../utils/rate-limit'

const schema = z.object({
  jobId: z.coerce.number().int().positive(),
  scheduledAt: z.string().datetime(),
  note: z.string().trim().max(500).optional().default(''),
})

export default defineEventHandler(async (event) => {
  const { userId } = await requireBusinessSession(event, 'manage_jobs')
  await enforceRateLimit(event, 'booking-propose', String(userId), 30, 60 * 60)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid booking.' })
  const db = useDb()
  const [row] = await db.select({ jobId: jobs.id, customerId: jobs.userId, jobStatus: jobs.status, jobTitle: jobs.title, quoteStatus: quotes.status })
    .from(jobs).innerJoin(quotes, and(eq(quotes.jobId, jobs.id), eq(quotes.proId, userId)))
    .where(eq(jobs.id, parsed.data.jobId)).limit(1)
  if (!row) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })
  if (row.quoteStatus !== 'accepted' || row.jobStatus !== 'in_progress') throw createError({ statusCode: 409, statusMessage: 'Job must be accepted/in progress to schedule.' })
  const when = new Date(parsed.data.scheduledAt)
  if (Number.isNaN(when.getTime()) || when.getTime() < Date.now() - 5 * 60 * 1000) throw createError({ statusCode: 422, statusMessage: 'Choose a valid future time.' })

  await db.insert(bookings).values({ jobId: row.jobId, proId: userId, customerId: row.customerId, scheduledAt: when, note: parsed.data.note || null, status: 'proposed' })
  await createNotification({ userId: row.customerId, type: 'booking_proposed', title: 'Schedule proposed', body: `A pro proposed a time for “${row.jobTitle}”.`, href: '/job-history' }).catch(() => null)
  return { ok: true }
})
