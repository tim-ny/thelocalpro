import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../utils/admin'
import { useDb } from '../../db'
import { businesses, users } from '../../db/schema'

const schema = z.object({
  userId: z.coerce.number().int().positive().optional(),
  businessId: z.coerce.number().int().positive().optional(),
  kycStatus: z.enum(['unverified', 'pending', 'verified', 'rejected']).optional(),
  backgroundCheckStatus: z.enum(['not_started', 'pending', 'passed', 'failed']).optional(),
  note: z.string().trim().max(500).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid request.' })
  const db = useDb()
  if (parsed.data.userId && parsed.data.kycStatus) {
    await db.update(users).set({ kycStatus: parsed.data.kycStatus, kycNote: parsed.data.note || null, updatedAt: new Date() }).where(eq(users.id, parsed.data.userId))
  }
  if (parsed.data.businessId && parsed.data.backgroundCheckStatus) {
    await db.update(businesses).set({ backgroundCheckStatus: parsed.data.backgroundCheckStatus }).where(eq(businesses.id, parsed.data.businessId))
  }
  return { ok: true }
})
