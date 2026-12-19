import { desc, eq } from 'drizzle-orm'
import { useDb } from '../../db'
import { businesses, savedPros } from '../../db/schema'
import { asUserId } from '../../utils/verification'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'customer') throw createError({ statusCode: 403, statusMessage: 'Customer account required.' })
  const userId = asUserId(session.user.id)
  const db = useDb()
  const rows = await db.select({
    id: savedPros.id,
    businessId: businesses.id,
    name: businesses.businessName,
    location: businesses.location,
    logo: businesses.logo,
    createdAt: savedPros.createdAt,
  }).from(savedPros).innerJoin(businesses, eq(savedPros.businessId, businesses.id)).where(eq(savedPros.customerId, userId)).orderBy(desc(savedPros.createdAt))
  return { saved: rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })) }
})
