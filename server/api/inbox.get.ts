import { and, desc, eq, or } from 'drizzle-orm'
import { useDb } from '../db'
import { jobs, messages, quotes, users } from '../db/schema'
import type { InboxConversation, InboxMessage } from '../../shared/types/inbox'

export default defineEventHandler(async (event): Promise<{ conversations: InboxConversation[] }> => {
  const session = await requireUserSession(event)
  const customerId = session.user.id
  const db = useDb()

  // Only pros who have quoted on this customer’s jobs can appear.
  const quotedPros = await db
    .selectDistinct({
      jobId: jobs.id,
      jobTitle: jobs.title,
      proId: users.id,
      proName: users.name,
      proEmail: users.email,
      proAvatarUrl: users.avatarUrl,
      quoteAmountCents: quotes.amountCents,
      quoteStatus: quotes.status,
      quoteCreatedAt: quotes.createdAt,
    })
    .from(quotes)
    .innerJoin(jobs, eq(quotes.jobId, jobs.id))
    .innerJoin(users, eq(quotes.proId, users.id))
    .where(and(eq(jobs.customerId, customerId), eq(users.role, 'pro')))
    .orderBy(desc(quotes.createdAt))
    .limit(100)

  if (!quotedPros.length) return { conversations: [] }

  const conversationKeys = new Set(quotedPros.map(row => `${row.jobId}:${row.proId}`))
  const messageRows: InboxMessage[] = (await db
    .select({ id: messages.id, jobId: messages.jobId, senderId: messages.senderId, recipientId: messages.recipientId, body: messages.body, readAt: messages.readAt, createdAt: messages.createdAt })
    .from(messages)
    .where(or(eq(messages.senderId, customerId), eq(messages.recipientId, customerId)))
    .orderBy(desc(messages.createdAt))
    .limit(500)).map(message => ({ ...message, readAt: message.readAt?.toISOString() ?? null, createdAt: message.createdAt.toISOString() }))

  const conversations: InboxConversation[] = quotedPros.map(row => ({
    id: `${row.jobId}:${row.proId}`,
    jobId: row.jobId,
    jobTitle: row.jobTitle,
    proId: row.proId,
    proName: row.proName || row.proEmail || 'Verified pro',
    proAvatarUrl: row.proAvatarUrl,
    quoteAmountCents: row.quoteAmountCents,
    quoteStatus: row.quoteStatus,
    quoteCreatedAt: row.quoteCreatedAt.toISOString(),
    lastMessageBody: null,
    lastMessageAt: null,
    unreadCount: 0,
  }))

  const byId = new Map(conversations.map(conversation => [conversation.id, conversation]))

  // `messageRows` is newest-first; don't overwrite a newer message.
  for (const message of messageRows) {
    if (!message.jobId) continue
    const proId = message.senderId === customerId ? message.recipientId : message.senderId
    if (proId === customerId) continue
    const key = `${message.jobId}:${proId}`
    if (!conversationKeys.has(key)) continue
    const conversation = byId.get(key)
    if (!conversation) continue
    if (!conversation.lastMessageAt) { conversation.lastMessageBody = message.body; conversation.lastMessageAt = message.createdAt }
    if (message.recipientId === customerId && !message.readAt) conversation.unreadCount++
  }

  conversations.sort((a, b) => new Date(b.lastMessageAt ?? b.quoteCreatedAt).getTime() - new Date(a.lastMessageAt ?? a.quoteCreatedAt).getTime())
  return { conversations }
})
