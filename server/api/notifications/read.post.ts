import { and, eq, isNull } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { notifications } from '../../db/schema'
import { asUserId } from '../../utils/verification'

const schema = z.object({ id: z.coerce.number().int().positive().optional() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const body = await readBody(event).catch(() => ({}))
  const parsed = schema.safeParse(body)
  const id = parsed.success ? parsed.data.id : undefined
  const db = useDb()
  if (id) {
    await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.id, id), eq(notifications.userId, userId), isNull(notifications.readAt)))
  } else {
    await db.update(notifications).set({ readAt: new Date() }).where(and(eq(notifications.userId, userId), isNull(notifications.readAt)))
  }
  return { ok: true }
})
