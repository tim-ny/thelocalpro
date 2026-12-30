import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { proAvailability } from '../../db/schema'
import { requireBusinessSession } from '../../utils/business-access'

const slotSchema = z.object({
  dayOfWeek: z.coerce.number().int().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  enabled: z.boolean().optional().default(true),
})
const schema = z.object({ slots: z.array(slotSchema).max(21) })

export default defineEventHandler(async (event) => {
  const { userId } = await requireBusinessSession(event, 'manage_business')
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid availability.' })
  const db = useDb()
  await db.delete(proAvailability).where(eq(proAvailability.userId, userId))
  if (parsed.data.slots.length) {
    await db.insert(proAvailability).values(parsed.data.slots.map(s => ({ userId, dayOfWeek: s.dayOfWeek, startTime: s.startTime, endTime: s.endTime, enabled: s.enabled })))
  }
  return { ok: true }
})
