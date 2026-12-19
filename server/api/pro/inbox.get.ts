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
    .limit(100)

  if (!quotedJobs.length) return { conversations: [] }

  const conversationKeys = new Set(quotedJobs.map((row) => `${row.jobId}:${userId}`))
  const messageRows: InboxMessage[] = (await db
    .select({ id: messages.id, jobId: messages.jobId, senderId: messages.senderId, recipientId: messages.recipientId, body: messages.body, readAt: messages.readAt, createdAt: messages.createdAt })
    .from(messages)
    .where(or(eq(messages.senderId, userId), eq(messages.recipientId, userId)))
    .orderBy(desc(messages.createdAt))
    .limit(500)).map((message) => ({ ...message, readAt: message.readAt?.toISOString() ?? null, createdAt: message.createdAt.toISOString() }))

  const conversations: InboxConversation[] = quotedJobs.map((row) => ({
    id: `${row.jobId}:${userId}`,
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
  }))

  const byId = new Map(conversations.map((conversation) => [conversation.id, conversation]))

  for (const message of messageRows) {
    if (!message.jobId) continue
    const key = `${message.jobId}:${userId}`
    if (!conversationKeys.has(key)) continue
    const conversation = byId.get(key)
    if (!conversation) continue
    if (!conversation.lastMessageAt) { conversation.lastMessageBody = message.body; conversation.lastMessageAt = message.createdAt }
    if (message.recipientId === userId && !message.readAt) conversation.unreadCount++
  }

  conversations.sort((a, b) => new Date(b.lastMessageAt ?? b.quoteCreatedAt).getTime() - new Date(a.lastMessageAt ?? a.quoteCreatedAt).getTime())
  return { conversations }
})
