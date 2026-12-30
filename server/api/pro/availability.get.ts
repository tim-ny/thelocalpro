import { asc, eq } from 'drizzle-orm'
import { useDb } from '../../db'
import { proAvailability } from '../../db/schema'
import { asUserId } from '../../utils/verification'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'business') throw createError({ statusCode: 403, statusMessage: 'Business account required.' })
  const userId = asUserId(session.user.id)
  const db = useDb()
  const rows = await db.select().from(proAvailability).where(eq(proAvailability.userId, userId)).orderBy(asc(proAvailability.dayOfWeek), asc(proAvailability.startTime))
  return { availability: rows }
})
