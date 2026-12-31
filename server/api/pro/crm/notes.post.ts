import { count, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../../db'
import { proClientNotes } from '../../../db/schema'
import { requireBusinessSession } from '../../../utils/business-access'
import { limitsForPlan } from '../../../utils/plan'

const schema = z.object({ customerUserId: z.coerce.number().int().positive(), note: z.string().trim().min(1).max(2000), followUpAt: z.string().datetime().optional() })
export default defineEventHandler(async (event) => {
  const { userId, business } = await requireBusinessSession(event, 'manage_jobs')
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid note.' })
  const db = useDb()
  const limits = limitsForPlan(business.plan)
  const [{ value }] = await db.select({ value: count() }).from(proClientNotes).where(eq(proClientNotes.proUserId, userId))
  if (Number(value) >= limits.crmNotes) throw createError({ statusCode: 403, statusMessage: `Plan limit reached (${limits.crmNotes} CRM notes). Upgrade to add more.` })
  await db.insert(proClientNotes).values({ proUserId: userId, customerUserId: parsed.data.customerUserId, note: parsed.data.note, followUpAt: parsed.data.followUpAt ? new Date(parsed.data.followUpAt) : null })
  return { ok: true }
})
