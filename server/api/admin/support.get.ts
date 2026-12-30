import { desc } from 'drizzle-orm'
import { requireAdminSession } from '../../utils/admin'
import { useDb } from '../../db'
import { supportTickets, users } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const db = useDb()
  const rows = await db.select({
    id: supportTickets.id,
    category: supportTickets.category,
    subject: supportTickets.subject,
    message: supportTickets.message,
    status: supportTickets.status,
    jobId: supportTickets.jobId,
    createdAt: supportTickets.createdAt,
    userName: users.name,
    userEmail: users.email,
  }).from(supportTickets).leftJoin(users, eq(supportTickets.userId, users.id)).orderBy(desc(supportTickets.createdAt)).limit(200)
  return { tickets: rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })) }
})
