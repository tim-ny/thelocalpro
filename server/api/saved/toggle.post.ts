import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { savedPros } from '../../db/schema'
import { asUserId } from '../../utils/verification'

const schema = z.object({ businessId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'customer') throw createError({ statusCode: 403, statusMessage: 'Customer account required.' })
  const userId = asUserId(session.user.id)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid business.' })

  const db = useDb()
  const [existing] = await db.select({ id: savedPros.id }).from(savedPros).where(and(eq(savedPros.customerId, userId), eq(savedPros.businessId, parsed.data.businessId))).limit(1)
  if (existing) {
    await db.delete(savedPros).where(eq(savedPros.id, existing.id))
    return { saved: false }
  }
  await db.insert(savedPros).values({ customerId: userId, businessId: parsed.data.businessId })
  return { saved: true }
})
