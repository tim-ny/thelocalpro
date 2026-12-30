import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { supportTickets } from '../../db/schema'
import { asUserId } from '../../utils/verification'

const schema = z.object({ id: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid ticket.' })
  const db = useDb()
  await db.update(supportTickets).set({ status: 'closed', updatedAt: new Date() }).where(and(eq(supportTickets.id, parsed.data.id), eq(supportTickets.userId, userId)))
  return { ok: true }
})
