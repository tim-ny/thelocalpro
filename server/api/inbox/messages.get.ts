import { and, asc, eq, or } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, messages } from '../../db/schema'
import type { InboxMessage } from '../../../shared/types/inbox'
import { canAccessJobConversation } from '../../utils/inbox'
import { asUserId } from '../../utils/verification'

const querySchema = z.object({ jobId: z.coerce.number().int().positive(), proId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event): Promise<{ messages: InboxMessage[] }> => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const parsed = querySchema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Valid job + pro ids are required.' })

  const { jobId, proId } = parsed.data
  if (!(await canAccessJobConversation(userId, jobId, proId))) throw createError({ statusCode: 403, statusMessage: 'You do not have access to this conversation.' })

  const db = useDb()
  const [job] = await db.select({ userId: jobs.userId }).from(jobs).where(eq(jobs.id, jobId)).limit(1)
  if (!job) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })

  // Determine the other participant in this conversation.
  const otherUserId = userId === job.userId ? proId : job.userId

  const rows = await db
    .select({ id: messages.id, jobId: messages.jobId, senderId: messages.senderId, recipientId: messages.recipientId, body: messages.body, readAt: messages.readAt, createdAt: messages.createdAt })
    .from(messages)
    .where(and(eq(messages.jobId, jobId), or(and(eq(messages.senderId, userId), eq(messages.recipientId, otherUserId)), and(eq(messages.senderId, otherUserId), eq(messages.recipientId, userId)))))
    .orderBy(asc(messages.createdAt))
    .limit(200)

  return { messages: rows.map((message) => ({ ...message, readAt: message.readAt?.toISOString() ?? null, createdAt: message.createdAt.toISOString() })) }
})
