import { desc, eq } from 'drizzle-orm'
import { useDb } from '../../db'
import { notifications } from '../../db/schema'
import { asUserId } from '../../utils/verification'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const db = useDb()
  const rows = await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)).limit(50)
  return { notifications: rows.map(n => ({ ...n, createdAt: n.createdAt.toISOString(), readAt: n.readAt?.toISOString() ?? null })) }
})
