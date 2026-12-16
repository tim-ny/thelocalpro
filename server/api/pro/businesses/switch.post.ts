import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../../db'
import { businesses } from '../../../db/schema'
import { asUserId } from '../../../utils/verification'

const schema = z.object({ businessId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'business') throw createError({ statusCode: 403, statusMessage: 'Business account required.' })
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid business.' })

  const userId = asUserId(session.user.id)
  const db = useDb()
  const [owned] = await db.select({ id: businesses.id }).from(businesses).where(and(eq(businesses.id, parsed.data.businessId), eq(businesses.userId, userId))).limit(1)
  if (!owned) throw createError({ statusCode: 404, statusMessage: 'Business not found.' })

  await replaceUserSession(event, { ...session, activeBusinessId: owned.id } as any)
  return { ok: true, activeBusinessId: owned.id }
})
