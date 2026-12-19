import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, messages } from '../../db/schema'
import type { InboxMessage } from '../../../shared/types/inbox'
import { clientIp, enforceRateLimit } from '../../utils/rate-limit'
import { canAccessJobConversation } from '../../utils/inbox'
import { asUserId } from '../../utils/verification'
import { createNotification } from '../../utils/notifications'
import { publishInboxEvent } from '../../utils/inbox-ws'

const bodySchema = z.object({ jobId: z.coerce.number().int().positive(), proId: z.coerce.number().int().positive(), body: z.string().trim().min(1).max(5000) })

export default defineEventHandler(async (event): Promise<{ message: InboxMessage }> => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'inbox-message', `${userId}:${clientIp(event)}`, 60, 60 * 60)

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Enter a message up to 5,000 characters.' })
  const { jobId, proId, body } = parsed.data
  if (!(await canAccessJobConversation(userId, jobId, proId))) throw createError({ statusCode: 403, statusMessage: 'You do not have access to this conversation.' })

  const db = useDb()
  const [job] = await db.select({ userId: jobs.userId, title: jobs.title }).from(jobs).where(eq(jobs.id, jobId)).limit(1)
  if (!job) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })

  const recipientId = userId === job.userId ? proId : job.userId
  if (recipientId === userId) throw createError({ statusCode: 400, statusMessage: 'Invalid recipient.' })

  const [inserted] = await db.insert(messages).values({ jobId, senderId: userId, recipientId, body }).returning()
  if (!inserted) throw createError({ statusCode: 500, statusMessage: 'Couldn’t send message.' })

  await createNotification({
    userId: recipientId,
    type: 'message_received',
    title: 'New message',
    body: `New message about “${job.title}”.`,
    href: userId === job.userId ? '/pro/inbox' : '/inbox',
  }).catch(() => null)

  const payload = { ...inserted, readAt: inserted.readAt?.toISOString() ?? null, createdAt: inserted.createdAt.toISOString() }
  publishInboxEvent([recipientId, userId], {
    type: 'inbox.message',
    conversation: { jobId, proId },
    message: payload,
  })

  return { message: payload }
})
