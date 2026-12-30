import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../utils/admin'
import { useDb } from '../../db'
import { businesses } from '../../db/schema'

const schema = z.object({
  businessId: z.coerce.number().int().positive(),
  status: z.enum(['verified', 'rejected', 'pending', 'unverified']),
  note: z.string().trim().max(500).optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid request.' })
  const db = useDb()
  await db.update(businesses).set({ verificationStatus: parsed.data.status, verificationNote: parsed.data.note || null }).where(eq(businesses.id, parsed.data.businessId))
  return { ok: true }
})
