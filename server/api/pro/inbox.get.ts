import { desc, eq, or } from 'drizzle-orm'
import { useDb } from '../../db'
import { jobs, messages, quotes, users } from '../../db/schema'
import type { InboxConversation, InboxMessage } from '../../../shared/types/inbox'
import { asUserId } from '../../utils/verification'

export default defineEventHandler(async (event): Promise<{ conversations: InboxConversation[] }> => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'business') throw createError({ statusCode: 403, statusMessage: 'Business account required.' })
  const userId = asUserId(session.user.id)
  const db = useDb()

  const quotedJobs = await db
    .selectDistinct({
      jobId: jobs.id,
      jobTitle: jobs.title,
      jobStatus: jobs.status,
      customerId: users.id,
      customerName: users.name,
      customerEmail: users.email,
      customerAvatar: users.avatar,
      quoteAmount: quotes.amount,
      quoteStatus: quotes.status,
      quoteCreatedAt: quotes.createdAt,
    })
    .from(quotes)
    .innerJoin(jobs, eq(quotes.jobId, jobs.id))
    .innerJoin(users, eq(jobs.userId, users.id))
    .where(eq(quotes.proId, userId))
    .orderBy(desc(quotes.createdAt))
    .limit(200)

  if (!quotedJobs.length) return { conversations: [] }

  const messageRows: InboxMessage[] = (await db
    .select({ id: messages.id, jobId: messages.jobId, senderId: messages.senderId, recipientId: messages.recipientId, body: messages.body, readAt: messages.readAt, createdAt: messages.createdAt })
    .from(messages)
    .where(or(eq(messages.senderId, userId), eq(messages.recipientId, userId)))
    .orderBy(desc(messages.createdAt))
    .limit(800)).map((message) => ({ ...message, readAt: message.readAt?.toISOString() ?? null, createdAt: message.createdAt.toISOString() }))

  const byCustomer = new Map<number, InboxConversation & { customerId: number }>()
  for (const row of quotedJobs) {
    const existing = byCustomer.get(row.customerId)
    const jobInfo = {
      jobId: row.jobId,
      jobTitle: row.jobTitle,
      jobStatus: row.jobStatus as InboxConversation['jobStatus'],
      quoteAmount: row.quoteAmount,
      quoteStatus: row.quoteStatus,
      quoteCreatedAt: row.quoteCreatedAt.toISOString(),
    }
    if (!existing) {
      byCustomer.set(row.customerId, {
        id: `customer:${row.customerId}`,
        jobId: row.jobId,
        jobTitle: row.jobTitle,
        jobStatus: row.jobStatus as InboxConversation['jobStatus'],
        proId: userId,
        proName: row.customerName || row.customerEmail || 'Customer',
        proAvatar: row.customerAvatar,
        quoteAmount: row.quoteAmount,
        quoteStatus: row.quoteStatus,
        quoteCreatedAt: row.quoteCreatedAt.toISOString(),
        lastMessageBody: null,
        lastMessageAt: null,
        unreadCount: 0,
        jobCount: 1,
        jobs: [jobInfo],
        customerId: row.customerId,
      })
    } else {
      existing.jobs = [...(existing.jobs ?? []), jobInfo]
      existing.jobCount = existing.jobs.length
    }
  }

  const conversations = [...byCustomer.values()]
  const allowed = new Map<number, Set<number>>()
  for (const c of conversations) allowed.set(c.customerId, new Set((c.jobs ?? []).map(j => j.jobId)))

  for (const message of messageRows) {
    if (!message.jobId) continue
    for (const conversation of conversations) {
      if (!allowed.get(conversation.customerId)?.has(message.jobId)) continue
      if (!conversation.lastMessageAt) {
        conversation.lastMessageBody = message.body
        conversation.lastMessageAt = message.createdAt
        conversation.jobId = message.jobId
        const job = (conversation.jobs ?? []).find(j => j.jobId === message.jobId)
        if (job) { conversation.jobTitle = job.jobTitle; conversation.jobStatus = job.jobStatus; conversation.quoteAmount = job.quoteAmount; conversation.quoteStatus = job.quoteStatus; conversation.quoteCreatedAt = job.quoteCreatedAt }
      }
      if (message.recipientId === userId && !message.readAt) conversation.unreadCount++
      break
    }
  }

  conversations.sort((a, b) => new Date(b.lastMessageAt ?? b.quoteCreatedAt).getTime() - new Date(a.lastMessageAt ?? a.quoteCreatedAt).getTime())
  return { conversations: conversations.map((c) => ({ ...c, customerId: c.customerId })) }
})
