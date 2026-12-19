import { and, asc, eq, inArray, or } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, messages, quotes } from '../../db/schema'
import type { InboxMessage } from '../../../shared/types/inbox'
import { asUserId } from '../../utils/verification'

const querySchema = z.object({
  jobId: z.coerce.number().int().min(0).optional().default(0),
  proId: z.coerce.number().int().positive(),
  customerId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event): Promise<{ messages: InboxMessage[] }> => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const parsed = querySchema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Valid ids are required.' })

  const { jobId, proId } = parsed.data
  const db = useDb()

  // Resolve customer/pro pair
  let customerId = parsed.data.customerId
  if (!customerId) {
    // caller may be customer
    if (userId !== proId) customerId = userId
  }
  if (!customerId) {
    // pro calling without customerId: not allowed for grouped fetch
    throw createError({ statusCode: 422, statusMessage: 'customerId is required.' })
  }

  // Access check: pro must have quoted a job owned by customer
  const accessRows = await db
    .select({ jobId: quotes.jobId, jobTitle: jobs.title })
    .from(quotes)
    .innerJoin(jobs, eq(quotes.jobId, jobs.id))
    .where(and(eq(quotes.proId, proId), eq(jobs.userId, customerId)))
    .limit(200)
  if (!accessRows.length) throw createError({ statusCode: 403, statusMessage: 'You do not have access to this conversation.' })
  if (userId !== customerId && userId !== proId) throw createError({ statusCode: 403, statusMessage: 'You do not have access to this conversation.' })

  const allowedJobIds = accessRows.map(r => r.jobId)
  const titleByJobId = new Map(accessRows.map(r => [r.jobId, r.jobTitle]))
  const targetJobIds = jobId && jobId > 0 ? [jobId] : allowedJobIds
  if (jobId && jobId > 0 && !allowedJobIds.includes(jobId)) throw createError({ statusCode: 403, statusMessage: 'You do not have access to this conversation.' })

  const rows = await db
    .select({ id: messages.id, jobId: messages.jobId, senderId: messages.senderId, recipientId: messages.recipientId, body: messages.body, readAt: messages.readAt, createdAt: messages.createdAt })
    .from(messages)
    .where(and(
      inArray(messages.jobId, targetJobIds),
      or(and(eq(messages.senderId, customerId), eq(messages.recipientId, proId)), and(eq(messages.senderId, proId), eq(messages.recipientId, customerId))),
    ))
    .orderBy(asc(messages.createdAt))
    .limit(500)

  return {
    messages: rows.map((message) => ({
      ...message,
      jobTitle: message.jobId ? titleByJobId.get(message.jobId) ?? null : null,
      readAt: message.readAt?.toISOString() ?? null,
      createdAt: message.createdAt.toISOString(),
    })),
  }
})
