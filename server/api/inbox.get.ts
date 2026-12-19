import { and, desc, eq, or } from 'drizzle-orm'
import { useDb } from '../db'
import { jobs, messages, quotes, users } from '../db/schema'
import type { InboxConversation, InboxMessage } from '../../shared/types/inbox'
import { asUserId } from '../utils/verification'

export default defineEventHandler(async (event): Promise<{ conversations: InboxConversation[] }> => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const db = useDb()

  const quotedPros = await db
    .selectDistinct({
      jobId: jobs.id,
      jobTitle: jobs.title,
      jobStatus: jobs.status,
      proId: users.id,
      proName: users.name,
      proEmail: users.email,
      proAvatar: users.avatar,
      quoteAmount: quotes.amount,
      quoteStatus: quotes.status,
      quoteCreatedAt: quotes.createdAt,
    })
    .from(quotes)
    .innerJoin(jobs, eq(quotes.jobId, jobs.id))
    .innerJoin(users, eq(quotes.proId, users.id))
    .where(and(eq(jobs.userId, userId), eq(users.role, 'business')))
    .orderBy(desc(quotes.createdAt))
    .limit(200)

  if (!quotedPros.length) return { conversations: [] }

  const messageRows: InboxMessage[] = (await db
    .select({ id: messages.id, jobId: messages.jobId, senderId: messages.senderId, recipientId: messages.recipientId, body: messages.body, readAt: messages.readAt, createdAt: messages.createdAt })
    .from(messages)
    .where(or(eq(messages.senderId, userId), eq(messages.recipientId, userId)))
    .orderBy(desc(messages.createdAt))
    .limit(800)).map((message) => ({ ...message, readAt: message.readAt?.toISOString() ?? null, createdAt: message.createdAt.toISOString() }))

  const byPro = new Map<number, InboxConversation>()
  for (const row of quotedPros) {
    const existing = byPro.get(row.proId)
    const jobInfo = {
      jobId: row.jobId,
      jobTitle: row.jobTitle,
      jobStatus: row.jobStatus as InboxConversation['jobStatus'],
      quoteAmount: row.quoteAmount,
      quoteStatus: row.quoteStatus,
      quoteCreatedAt: row.quoteCreatedAt.toISOString(),
    }
    if (!existing) {
      byPro.set(row.proId, {
        id: `pro:${row.proId}`,
        jobId: row.jobId,
        jobTitle: row.jobTitle,
        jobStatus: row.jobStatus as InboxConversation['jobStatus'],
        proId: row.proId,
        proName: row.proName || row.proEmail || 'Pro',
        proAvatar: row.proAvatar,
        quoteAmount: row.quoteAmount,
        quoteStatus: row.quoteStatus,
        quoteCreatedAt: row.quoteCreatedAt.toISOString(),
        lastMessageBody: null,
        lastMessageAt: null,
        unreadCount: 0,
        jobCount: 1,
        jobs: [jobInfo],
      })
    } else {
      existing.jobs = [...(existing.jobs ?? []), jobInfo]
      existing.jobCount = existing.jobs.length
      // keep latest quote/job as primary (rows already desc by quoteCreatedAt)
    }
  }

  const conversations = [...byPro.values()]
  const allowed = new Map<number, Set<number>>() // proId -> jobIds
  for (const c of conversations) allowed.set(c.proId, new Set((c.jobs ?? []).map(j => j.jobId)))

  for (const message of messageRows) {
    if (!message.jobId) continue
    // find which conversation this belongs to
    for (const conversation of conversations) {
      if (!allowed.get(conversation.proId)?.has(message.jobId)) continue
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
  return { conversations }
})
