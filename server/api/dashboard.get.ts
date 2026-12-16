import { and, desc, eq, inArray, isNull, or, sql } from 'drizzle-orm'
import { useDb } from '../db'
import { jobAttachments, jobs, messages, users } from '../db/schema'
import type { DashboardJob, DashboardResponse } from '../../shared/types/dashboard'
import { asUserId } from '../utils/verification'

const relevantStatuses = ['active', 'quoted', 'in_progress'] as const

type JobRow = {
  id: number
  title: string
  category: string | null
  description: string
  location: string | null
  budgetMin: number | null
  budgetMax: number | null
  preferredTiming: string | null
  status: DashboardJob['status']
  createdAt: Date
  updatedAt: Date
}

function serializeJob(job: JobRow, attachments: DashboardJob['attachments'] = []): DashboardJob {
  return {
    ...job,
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString(),
    attachments,
  }
}

export default defineEventHandler(async (event): Promise<DashboardResponse> => {
  const session = await requireUserSession(event)
  if (session.user.role === 'business') throw createError({ statusCode: 403, statusMessage: 'Customer account required.' })
  const userId = asUserId(session.user.id)
  const db = useDb()

  const jobSelection = {
    id: jobs.id,
    title: jobs.title,
    category: jobs.category,
    description: jobs.description,
    location: jobs.location,
    budgetMin: jobs.budgetMin,
    budgetMax: jobs.budgetMax,
    preferredTiming: jobs.preferredTiming,
    status: jobs.status,
    createdAt: jobs.createdAt,
    updatedAt: jobs.updatedAt,
  }

  const [profileRows, relevantJobs, recentMessages, unreadRows] = await Promise.all([
    db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        phone: users.phone,
        location: users.location,
        avatar: users.avatar,
        role: users.role,
        emailVerifiedAt: users.emailVerifiedAt,
        phoneVerifiedAt: users.phoneVerifiedAt,
        marketingOptIn: users.marketingOptIn,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1),

    db
      .select(jobSelection)
      .from(jobs)
      .where(and(eq(jobs.userId, userId), inArray(jobs.status, [...relevantStatuses])))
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
      .where(or(eq(messages.senderId, userId), eq(messages.recipientId, userId)))
      .orderBy(desc(messages.createdAt))
      .limit(10),

    db
      .select({ count: sql<number>`count(*)::int`.as('count') })
      .from(messages)
      .where(and(eq(messages.recipientId, userId), isNull(messages.readAt))),
  ])

  const profileRow = profileRows[0]
  if (!profileRow) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  const jobIds = relevantJobs.map((job) => job.id)
  const attachmentRows = jobIds.length
    ? await db
        .select({
          id: jobAttachments.id,
          jobId: jobAttachments.jobId,
          name: jobAttachments.name,
          url: jobAttachments.url,
          mimeType: jobAttachments.mimeType,
          size: jobAttachments.size,
        })
        .from(jobAttachments)
        .where(inArray(jobAttachments.jobId, jobIds))
        .orderBy(desc(jobAttachments.createdAt))
    : []

  const attachmentsByJob = new Map<number, NonNullable<DashboardJob['attachments']>>()
  for (const attachment of attachmentRows) {
    const list = attachmentsByJob.get(attachment.jobId) ?? []
    list.push(attachment)
    attachmentsByJob.set(attachment.jobId, list)
  }

  const activeJobs = relevantJobs.filter((job) => job.status === 'active').map((job) => serializeJob(job, attachmentsByJob.get(job.id) ?? []))
  const quotedJobs = relevantJobs.filter((job) => job.status === 'quoted').map((job) => serializeJob(job, attachmentsByJob.get(job.id) ?? []))
  const inProgressJobs = relevantJobs.filter((job) => job.status === 'in_progress').map((job) => serializeJob(job, attachmentsByJob.get(job.id) ?? []))

  return {
    profile: {
      id: profileRow.id,
      email: profileRow.email,
      name: profileRow.name,
      phone: profileRow.phone,
      location: profileRow.location,
      avatar: profileRow.avatar,
      role: profileRow.role,
      emailVerified: profileRow.emailVerifiedAt !== null,
      phoneVerified: profileRow.phoneVerifiedAt !== null,
      marketingOptIn: profileRow.marketingOptIn,
      memberSince: profileRow.createdAt?.toISOString() ?? null,
    },
    activeJobs,
    quotedJobs,
    inProgressJobs,
    recentMessages: recentMessages.map((message) => ({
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
