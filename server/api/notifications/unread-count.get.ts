import { and, eq, isNull } from 'drizzle-orm'
import { useDb } from '../../db'
import { notifications } from '../../db/schema'
import { asUserId } from '../../utils/verification'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const db = useDb()
  const rows = await db.select({ id: notifications.id }).from(notifications).where(and(eq(notifications.userId, userId), isNull(notifications.readAt))).limit(200)
  return { unread: rows.length }
})
