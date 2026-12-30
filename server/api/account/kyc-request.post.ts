import { eq } from 'drizzle-orm'
import { useDb } from '../../db'
import { users } from '../../db/schema'
import { asUserId } from '../../utils/verification'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const db = useDb()
  await db.update(users).set({ kycStatus: 'pending', kycNote: null, updatedAt: new Date() }).where(eq(users.id, userId))
  return { ok: true, status: 'pending' }
})
