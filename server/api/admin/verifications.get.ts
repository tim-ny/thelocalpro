import { desc, eq } from 'drizzle-orm'
import { requireAdminSession } from '../../utils/admin'
import { useDb } from '../../db'
import { businesses } from '../../db/schema'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const db = useDb()
  const rows = await db.select({
    id: businesses.id,
    name: businesses.businessName,
    licenseNumber: businesses.licenseNumber,
    insuranceProvider: businesses.insuranceProvider,
    verificationStatus: businesses.verificationStatus,
    verificationNote: businesses.verificationNote,
    createdAt: businesses.createdAt,
  }).from(businesses).orderBy(desc(businesses.createdAt)).limit(100)
  return { businesses: rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })) }
})
