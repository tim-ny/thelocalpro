import { desc, eq } from 'drizzle-orm'
import { useDb } from '../../db'
import { supportTickets } from '../../db/schema'
import { asUserId } from '../../utils/verification'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const db = useDb()
  const rows = await db.select().from(supportTickets).where(eq(supportTickets.userId, userId)).orderBy(desc(supportTickets.createdAt)).limit(50)
  return { tickets: rows.map(t => ({ ...t, createdAt: t.createdAt.toISOString(), updatedAt: t.updatedAt.toISOString() })) }
})
