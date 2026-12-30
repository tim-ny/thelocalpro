import { and, asc, eq, gte, inArray } from 'drizzle-orm'
import { useDb } from '../../db'
import { bookings, jobs, users } from '../../db/schema'
import { asUserId } from '../../utils/verification'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const role = session.user.role
  const db = useDb()
  const now = new Date(Date.now() - 60 * 60 * 1000)
  const where = role === 'business'
    ? and(eq(bookings.proId, userId), inArray(bookings.status, ['proposed', 'confirmed']), gte(bookings.scheduledAt, now))
    : and(eq(bookings.customerId, userId), inArray(bookings.status, ['proposed', 'confirmed']), gte(bookings.scheduledAt, now))

  const rows = await db.select({
    id: bookings.id,
    jobId: bookings.jobId,
    jobTitle: jobs.title,
    scheduledAt: bookings.scheduledAt,
    status: bookings.status,
    note: bookings.note,
    otherName: users.name,
  }).from(bookings)
    .innerJoin(jobs, eq(bookings.jobId, jobs.id))
    .innerJoin(users, eq(role === 'business' ? bookings.customerId : bookings.proId, users.id))
    .where(where)
    .orderBy(asc(bookings.scheduledAt))
    .limit(20)

  return { bookings: rows.map(r => ({ ...r, scheduledAt: r.scheduledAt.toISOString() })) }
})
