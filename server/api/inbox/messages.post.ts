import { z } from 'zod'
import { useDb } from '../../db'
import { messages } from '../../db/schema'
import type { InboxMessage } from '../../../shared/types/inbox'
import { clientIp, enforceRateLimit } from '../../utils/rate-limit'
import { proHasQuotedOnCustomerJob } from '../../utils/inbox'

const bodySchema = z.object({ jobId: z.uuid(), proId: z.uuid(), body: z.string().trim().min(1).max(5000) })

export default defineEventHandler(async (event): Promise<{ message: InboxMessage }> => {
  const session = await requireUserSession(event)
  const customerId = session.user.id
  await enforceRateLimit(event, 'inbox-message', `${customerId}:${clientIp(event)}`, 60, 60 * 60)

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Enter a message up to 5,000 characters.' })
  const { jobId, proId, body } = parsed.data
  if (!(await proHasQuotedOnCustomerJob(customerId, jobId, proId))) throw createError({ statusCode: 403, statusMessage: 'That pro hasn’t quoted on this job.' })

  const db = useDb()
  const [inserted] = await db.insert(messages).values({ jobId, senderId: customerId, recipientId: proId, body }).returning()
  if (!inserted) throw createError({ statusCode: 500, statusMessage: 'Couldn’t send message.' })

  return { message: { ...inserted, readAt: inserted.readAt?.toISOString() ?? null, createdAt: inserted.createdAt.toISOString() } }
})
