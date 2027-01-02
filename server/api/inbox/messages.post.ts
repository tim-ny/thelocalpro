import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, messages, quotes } from '../../db/schema'
import type { InboxMessage } from '../../../shared/types/inbox'
import { clientIp, enforceRateLimit } from '../../utils/rate-limit'
import { asUserId } from '../../utils/verification'
import { createNotification } from '../../utils/notifications'
import { publishInboxEvent } from '../../utils/inbox-ws'

const bodySchema = z.object({
  jobId: z.coerce.number().int().positive(),
  proId: z.coerce.number().int().positive(),
  customerId: z.coerce.number().int().positive().optional(),
  body: z.string().trim().min(1).max(5000),
})

export default defineEventHandler(async (event): Promise<{ message: InboxMessage }> => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'inbox-message', `${userId}:${clientIp(event)}`, 60, 60 * 60)

  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Enter a message up to 5,000 characters.' })
  const { jobId, proId, body } = parsed.data
  const db = useDb()

  const [job] = await db.select({ userId: jobs.userId, title: jobs.title, isDisabled: jobs.isDisabled }).from(jobs).where(eq(jobs.id, jobId)).limit(1)
  if (!job) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })
  if (job.isDisabled) throw createError({ statusCode: 403, statusMessage: 'This job post has been disabled by an admin.' })

  const customerId = parsed.data.customerId ?? job.userId
  if (job.userId !== customerId) throw createError({ statusCode: 403, statusMessage: 'Invalid conversation.' })

  // Access check: pro quoted this job and caller is party
  const [quote] = await db.select({ id: quotes.id }).from(quotes).where(and(eq(quotes.jobId, jobId), eq(quotes.proId, proId))).limit(1)
  if (!quote) throw createError({ statusCode: 403, statusMessage: 'You do not have access to this conversation.' })
  if (userId !== customerId && userId !== proId) throw createError({ statusCode: 403, statusMessage: 'You do not have access to this conversation.' })

  const recipientId = userId === customerId ? proId : customerId
  if (recipientId === userId) throw createError({ statusCode: 400, statusMessage: 'Invalid recipient.' })

  const [inserted] = await db.insert(messages).values({ jobId, senderId: userId, recipientId, body }).returning()
  if (!inserted) throw createError({ statusCode: 500, statusMessage: 'Couldn’t send message.' })

  await createNotification({
    userId: recipientId,
    type: 'message_received',
    title: 'New message',
    body: `New message about “${job.title}”.`,
    href: userId === customerId ? '/pro/inbox' : '/inbox',
  }).catch(() => null)

  const payload = { ...inserted, jobTitle: job.title, readAt: inserted.readAt?.toISOString() ?? null, createdAt: inserted.createdAt.toISOString() }
  publishInboxEvent([recipientId, userId], {
    type: 'inbox.message',
    conversation: { jobId, proId, customerId },
    message: payload,
  })

  return { message: payload }
})
