import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../utils/admin'
import { useDb } from '../../db'
import { supportTickets } from '../../db/schema'

const schema = z.object({ id: z.coerce.number().int().positive(), status: z.enum(['open', 'in_review', 'resolved', 'closed']) })

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid request.' })
  const db = useDb()
  await db.update(supportTickets).set({ status: parsed.data.status, updatedAt: new Date() }).where(eq(supportTickets.id, parsed.data.id))
  return { ok: true }
})
