import { eq } from 'drizzle-orm'
import { useDb } from '../../db'
import { savedPros } from '../../db/schema'
import { asUserId } from '../../utils/verification'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'customer') return { ids: [] as number[] }
  const userId = asUserId(session.user.id)
  const db = useDb()
  const rows = await db.select({ businessId: savedPros.businessId }).from(savedPros).where(eq(savedPros.customerId, userId))
  return { ids: rows.map(r => r.businessId) }
})
