import { z } from 'zod'
import { useDb } from '../../db'
import { supportTickets } from '../../db/schema'
import { asUserId } from '../../utils/verification'
import { enforceRateLimit } from '../../utils/rate-limit'

const schema = z.object({
  category: z.enum(['general', 'dispute', 'billing', 'safety', 'verification']).default('general'),
  subject: z.string().trim().min(3).max(180),
  message: z.string().trim().min(10).max(4000),
  jobId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'support-ticket-create', String(userId), 10, 60 * 60)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Please provide a subject and message.' })
  const db = useDb()
  const [row] = await db.insert(supportTickets).values({
    userId,
    jobId: parsed.data.jobId ?? null,
    category: parsed.data.category,
    subject: parsed.data.subject,
    message: parsed.data.message,
    status: 'open',
  }).returning({ id: supportTickets.id })
  return { ok: true, id: row?.id }
})
