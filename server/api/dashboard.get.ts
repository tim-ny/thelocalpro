import { and, desc, eq, inArray, isNull, or, sql } from 'drizzle-orm'
import { useDb } from '../db'
import { jobs, messages, users } from '../db/schema'
import type { DashboardJob, DashboardResponse } from '../../shared/types/dashboard'

const relevantStatuses = ['active', 'quoted', 'in_progress'] as const

function serializeJob(job: {
  id: string
  title: string
  categorySlug: string | null
  description: string
  location: string | null
  budgetMinCents: number | null
  budgetMaxCents: number | null
  preferredTiming: string | null
  status: DashboardJob['status']
  createdAt: Date
  updatedAt: Date
}): DashboardJob {
  return {
    ...job,
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString(),
  }
}

export default defineEventHandler(async (event): Promise<DashboardResponse> => {
  const session = await requireUserSession(event)
  const customerId = session.user.id
  const db = useDb()

  const jobSelection = {
    id: jobs.id,
    title: jobs.title,
    categorySlug: jobs.categorySlug,
    description: jobs.description,
    location: jobs.location,
    budgetMinCents: jobs.budgetMinCents,
    budgetMaxCents: jobs.budgetMaxCents,
    preferredTiming: jobs.preferredTiming,
    status: jobs.status,
    createdAt: jobs.createdAt,
    updatedAt: jobs.updatedAt,
  }

  // Independent reads run concurrently; job/message lists are capped + indexed.
  const [profileRows, relevantJobs, recentMessages, unreadRows] = await Promise.all([
    db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        phone: users.phone,
        location: users.location,
        avatarUrl: users.avatarUrl,
        role: users.role,
        emailVerifiedAt: users.emailVerifiedAt,
        phoneVerifiedAt: users.phoneVerifiedAt,
        marketingOptIn: users.marketingOptIn,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, customerId))
      .limit(1),

    db
      .select(jobSelection)
      .from(jobs)
      .where(and(eq(jobs.customerId, customerId), inArray(jobs.status, [...relevantStatuses])))
      .orderBy(desc(jobs.updatedAt))
      .limit(50),

    db
      .select({
        id: messages.id,
        jobId: messages.jobId,
        senderId: messages.senderId,
        recipientId: messages.recipientId,
        body: messages.body,
        readAt: messages.readAt,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .where(or(eq(messages.senderId, customerId), eq(messages.recipientId, customerId)))
      .orderBy(desc(messages.createdAt))
      .limit(10),

    db
      .select({ count: sql<number>`count(*)::int`.as('count') })
      .from(messages)
      .where(and(eq(messages.recipientId, customerId), isNull(messages.readAt))),
  ])

  const profileRow = profileRows[0]
  if (!profileRow) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  const activeJobs = relevantJobs.filter(job => job.status === 'active').map(serializeJob)
  const quotedJobs = relevantJobs.filter(job => job.status === 'quoted').map(serializeJob)
  const inProgressJobs = relevantJobs.filter(job => job.status === 'in_progress').map(serializeJob)

  return {
    profile: {
      id: profileRow.id,
      email: profileRow.email,
      name: profileRow.name,
      phone: profileRow.phone,
      location: profileRow.location,
      avatarUrl: profileRow.avatarUrl,
      role: profileRow.role,
      emailVerified: profileRow.emailVerifiedAt !== null,
      phoneVerified: profileRow.phoneVerifiedAt !== null,
      marketingOptIn: profileRow.marketingOptIn,
      memberSince: profileRow.createdAt?.toISOString() ?? null,
    },
    activeJobs,
    quotedJobs,
    inProgressJobs,
    recentMessages: recentMessages.map(message => ({
      ...message,
      readAt: message.readAt?.toISOString() ?? null,
      createdAt: message.createdAt.toISOString(),
    })),
    stats: {
      active: activeJobs.length,
      quoted: quotedJobs.length,
      inProgress: inProgressJobs.length,
      unreadMessages: unreadRows[0]?.count ?? 0,
    },
  }
})
