import { desc } from 'drizzle-orm'
import { requireAdminSession } from '../../utils/admin'
import { useDb } from '../../db'
import { users } from '../../db/schema'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const db = useDb()
  const rows = await db.select({ id: users.id, name: users.name, email: users.email, role: users.role, kycStatus: users.kycStatus, kycNote: users.kycNote, createdAt: users.createdAt }).from(users).orderBy(desc(users.createdAt)).limit(200)
  return { users: rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })) }
})
