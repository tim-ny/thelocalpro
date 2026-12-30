import { and, asc, eq, gte, lte } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { bookings, jobs, users } from '../../db/schema'
import { asUserId } from '../../utils/verification'

const schema = z.object({
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const role = session.user.role
  const parsed = schema.safeParse(getQuery(event))
  const from = parsed.success && parsed.data.from ? new Date(parsed.data.from) : new Date(Date.now() - 7 * 86400000)
  const to = parsed.success && parsed.data.to ? new Date(parsed.data.to) : new Date(Date.now() + 60 * 86400000)
  const db = useDb()

  const where = role === 'business'
    ? and(eq(bookings.proId, userId), gte(bookings.scheduledAt, from), lte(bookings.scheduledAt, to))
    : and(eq(bookings.customerId, userId), gte(bookings.scheduledAt, from), lte(bookings.scheduledAt, to))

  const rows = await db.select({
    id: bookings.id, jobId: bookings.jobId, jobTitle: jobs.title, scheduledAt: bookings.scheduledAt, status: bookings.status, note: bookings.note, otherName: users.name,
  }).from(bookings)
    .innerJoin(jobs, eq(bookings.jobId, jobs.id))
    .innerJoin(users, eq(role === 'business' ? bookings.customerId : bookings.proId, users.id))
    .where(where).orderBy(asc(bookings.scheduledAt)).limit(200)

  return { bookings: rows.map(r => ({ ...r, scheduledAt: r.scheduledAt.toISOString() })) }
})
