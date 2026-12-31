import { and, eq, ne } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, quotes } from '../../db/schema'
import { asUserId } from '../../utils/verification'
import { createNotification } from '../../utils/notifications'
import { enforceRateLimit } from '../../utils/rate-limit'

const schema = z.object({
  quoteId: z.coerce.number().int().positive(),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'customer') throw createError({ statusCode: 403, statusMessage: 'Customer account required.' })
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'quote-accept', String(userId), 30, 60 * 60)

  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid quote.' })

  const db = useDb()
  const [row] = await db
    .select({
      quoteId: quotes.id,
      quoteStatus: quotes.status,
      proId: quotes.proId,
      jobId: jobs.id,
      jobUserId: jobs.userId,
      jobStatus: jobs.status,
      jobTitle: jobs.title,
    })
    .from(quotes)
    .innerJoin(jobs, eq(quotes.jobId, jobs.id))
    .where(eq(quotes.id, parsed.data.quoteId))
    .limit(1)

  if (!row || row.jobUserId !== userId) throw createError({ statusCode: 404, statusMessage: 'Quote not found.' })
  if (!['active', 'quoted'].includes(row.jobStatus)) throw createError({ statusCode: 409, statusMessage: 'This job can no longer be accepted.' })
  if (row.quoteStatus !== 'pending') throw createError({ statusCode: 409, statusMessage: 'This quote is no longer pending.' })

  await db.update(quotes).set({ status: 'accepted' }).where(eq(quotes.id, row.quoteId))
  await db.update(quotes).set({ status: 'declined' }).where(and(eq(quotes.jobId, row.jobId), ne(quotes.id, row.quoteId), eq(quotes.status, 'pending')))
  await db.update(jobs).set({ status: 'in_progress' }).where(eq(jobs.id, row.jobId))

  const { recordJobEvent } = await import('../../utils/job-events')
  await recordJobEvent({ jobId: row.jobId, actorUserId: userId, type: 'quote_accepted', fromStatus: row.jobStatus, toStatus: 'in_progress', note: 'Customer accepted quote' })

  await createNotification({
    userId: row.proId,
    type: 'quote_accepted',
    title: 'Your quote was accepted',
    body: `The customer accepted your quote for “${row.jobTitle}”.`,
    href: '/pro/in-progress',
  }).catch(() => null)

  return { ok: true }
})
