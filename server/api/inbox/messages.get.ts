import { and, asc, eq, or } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { messages } from '../../db/schema'
import type { InboxMessage } from '../../../shared/types/inbox'
import { proHasQuotedOnCustomerJob } from '../../utils/inbox'

const querySchema = z.object({ jobId: z.uuid(), proId: z.uuid() })

export default defineEventHandler(async (event): Promise<{ messages: InboxMessage[] }> => {
  const session = await requireUserSession(event)
  const customerId = session.user.id
  const parsed = querySchema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Valid job + pro ids are required.' })

  const { jobId, proId } = parsed.data
  if (!(await proHasQuotedOnCustomerJob(customerId, jobId, proId))) throw createError({ statusCode: 403, statusMessage: 'That pro hasn’t quoted on this job.' })

  const db = useDb()
  const rows = await db
    .select({ id: messages.id, jobId: messages.jobId, senderId: messages.senderId, recipientId: messages.recipientId, body: messages.body, readAt: messages.readAt, createdAt: messages.createdAt })
    .from(messages)
    .where(and(eq(messages.jobId, jobId), or(and(eq(messages.senderId, customerId), eq(messages.recipientId, proId)), and(eq(messages.senderId, proId), eq(messages.recipientId, customerId)))))
    .orderBy(asc(messages.createdAt))
    .limit(200)

  return { messages: rows.map(message => ({ ...message, readAt: message.readAt?.toISOString() ?? null, createdAt: message.createdAt.toISOString() })) }
})
