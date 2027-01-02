import { and, desc, eq, inArray, isNull, or, sql } from 'drizzle-orm'
import { useDb } from '../db'
import { businesses, jobAttachments, jobs, messages, quotes, users } from '../db/schema'
import type { DashboardJob, DashboardResponse } from '../../shared/types/dashboard'
import { asUserId } from '../utils/verification'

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
  cancelledAt: Date | null
  createdAt: Date
  updatedAt: Date
}

function serializeJob(job: JobRow, attachments: DashboardJob['attachments'] = [], jobQuotes: DashboardJob['quotes'] = []): DashboardJob {
  return {
    ...job,
    cancelledAt: job.cancelledAt?.toISOString() ?? null,
    createdAt: job.createdAt.toISOString(),
    updatedAt: job.updatedAt.toISOString(),
    attachments,
    quotes: jobQuotes,
    quoteCount: jobQuotes.length,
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
    cancelledAt: jobs.cancelledAt,
    createdAt: jobs.createdAt,
    updatedAt: jobs.updatedAt,
  }

  const [profileRows, allJobRows, recentMessages, unreadRows] = await Promise.all([
    db.select({
      id: users.id, email: users.email, name: users.name, phone: users.phone, location: users.location, avatar: users.avatar, role: users.role,
      emailVerifiedAt: users.emailVerifiedAt, phoneVerifiedAt: users.phoneVerifiedAt, marketingOptIn: users.marketingOptIn, createdAt: users.createdAt,
    }).from(users).where(eq(users.id, userId)).limit(1),

    db.select(jobSelection).from(jobs).where(and(eq(jobs.userId, userId), eq(jobs.isDisabled, false))).orderBy(desc(jobs.updatedAt)).limit(100),

    db.select({ id: messages.id, jobId: messages.jobId, senderId: messages.senderId, recipientId: messages.recipientId, body: messages.body, readAt: messages.readAt, createdAt: messages.createdAt })
      .from(messages).where(or(eq(messages.senderId, userId), eq(messages.recipientId, userId))).orderBy(desc(messages.createdAt)).limit(10),

    db.select({ count: sql<number>`count(*)::int`.as('count') }).from(messages).where(and(eq(messages.recipientId, userId), isNull(messages.readAt))),
  ])

  const profileRow = profileRows[0]
  if (!profileRow) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  const jobIds = allJobRows.map((job) => job.id)

  const [attachmentRows, quoteRows] = await Promise.all([
    jobIds.length ? db.select({ id: jobAttachments.id, jobId: jobAttachments.jobId, name: jobAttachments.name, url: jobAttachments.url, mimeType: jobAttachments.mimeType, size: jobAttachments.size }).from(jobAttachments).where(inArray(jobAttachments.jobId, jobIds)).orderBy(desc(jobAttachments.createdAt)) : Promise.resolve([]),
    jobIds.length ? db.select({ id: quotes.id, jobId: quotes.jobId, proId: quotes.proId, amount: quotes.amount, status: quotes.status, createdAt: quotes.createdAt, proName: users.name }).from(quotes).innerJoin(users, eq(quotes.proId, users.id)).where(inArray(quotes.jobId, jobIds)).orderBy(desc(quotes.createdAt)) : Promise.resolve([]),
  ])

  // business names for pros
  const proIds = [...new Set(quoteRows.map(q => q.proId))]
  const businessRows = proIds.length ? await db.select({ userId: businesses.userId, businessName: businesses.businessName }).from(businesses).where(inArray(businesses.userId, proIds)) : []
  const businessNameByUser = new Map(businessRows.map(b => [b.userId, b.businessName]))

  const attachmentsByJob = new Map<number, NonNullable<DashboardJob['attachments']>>()
  for (const attachment of attachmentRows) {
    const list = attachmentsByJob.get(attachment.jobId) ?? []
    list.push(attachment)
    attachmentsByJob.set(attachment.jobId, list)
  }

  const quotesByJob = new Map<number, NonNullable<DashboardJob['quotes']>>()
  for (const q of quoteRows) {
    const list = quotesByJob.get(q.jobId) ?? []
    list.push({ id: q.id, proId: q.proId, proName: q.proName, businessName: businessNameByUser.get(q.proId) || null, amount: q.amount, status: q.status, createdAt: q.createdAt.toISOString() })
    quotesByJob.set(q.jobId, list)
  }

  let allJobs = allJobRows.map((job) => serializeJob(job, attachmentsByJob.get(job.id) ?? [], quotesByJob.get(job.id) ?? []))

  // Demo visualization cards (shown in dev when the customer has no jobs yet).
  if (import.meta.dev && allJobs.length === 0) {
    const now = Date.now()
    const iso = (daysAgo: number) => new Date(now - daysAgo * 24 * 60 * 60 * 1000).toISOString()
    const demoQuoted: DashboardJob[] = [
      {
        id: -101,
        title: 'Fix leaking kitchen sink and replace tap',
        category: 'plumbing',
        description: 'Kitchen sink has been leaking under the cabinet for a few days. I also want the old tap replaced with a new mixer tap I already bought.',
        location: 'Camden, Greater London, NW1 0NE',
        budgetMin: 12000,
        budgetMax: 25000,
        preferredTiming: 'asap',
        status: 'quoted',
        createdAt: iso(2),
        updatedAt: iso(1),
        quoteCount: 3,
        quotes: [
          { id: -1, proId: -11, proName: 'Alex Morgan', businessName: 'Morgan Plumbing Co.', amount: 15000, status: 'pending', createdAt: iso(1) },
          { id: -2, proId: -12, proName: 'Sarah Khan', businessName: 'BrightSpark Electrics', amount: 18500, status: 'pending', createdAt: iso(1) },
          { id: -3, proId: -13, proName: 'Daniel Okafor', businessName: 'FixRight Home Services', amount: 22000, status: 'pending', createdAt: iso(0) },
        ],
      },
      {
        id: -102,
        title: 'Install 4 ceiling lights and a dimmer switch',
        category: 'electrical',
        description: 'Need help installing four ceiling lights in the living room and hallway, plus replacing one switch with a dimmer.',
        location: 'Islington, Greater London, N1 0QH',
        budgetMin: 18000,
        budgetMax: 35000,
        preferredTiming: '1-week',
        status: 'quoted',
        createdAt: iso(3),
        updatedAt: iso(2),
        quoteCount: 3,
        quotes: [
          { id: -4, proId: -12, proName: 'Sarah Khan', businessName: 'BrightSpark Electrics', amount: 21000, status: 'pending', createdAt: iso(2) },
          { id: -5, proId: -11, proName: 'Alex Morgan', businessName: 'Morgan Plumbing Co.', amount: 29000, status: 'pending', createdAt: iso(2) },
          { id: -6, proId: -13, proName: 'Daniel Okafor', businessName: 'FixRight Home Services', amount: 34000, status: 'pending', createdAt: iso(1) },
        ],
      },
      {
        id: -103,
        title: 'Deep clean 2-bedroom flat before move-in',
        category: 'cleaning',
        description: 'Looking for a full deep clean of a 2-bedroom flat before move-in, including kitchen appliances, bathroom descaling, and windows inside.',
        location: 'Hackney, Greater London, E8 1DY',
        budgetMin: 9000,
        budgetMax: 18000,
        preferredTiming: '1-week',
        status: 'quoted',
        createdAt: iso(4),
        updatedAt: iso(3),
        quoteCount: 2,
        quotes: [
          { id: -7, proId: -13, proName: 'Daniel Okafor', businessName: 'FixRight Home Services', amount: 11000, status: 'pending', createdAt: iso(3) },
          { id: -8, proId: -12, proName: 'Sarah Khan', businessName: 'BrightSpark Electrics', amount: 14500, status: 'pending', createdAt: iso(2) },
        ],
      },
    ]

    const demoInProgress: DashboardJob[] = [
      {
        id: -201,
        title: 'Bathroom tile repair and resealing',
        category: 'general-repairs',
        description: 'A few cracked tiles around the shower and old sealant needs removing and replacing to stop moisture getting behind the wall.',
        location: 'Greenwich, Greater London, SE10 9NF',
        budgetMin: 15000,
        budgetMax: 30000,
        preferredTiming: '1-week',
        status: 'in_progress',
        createdAt: iso(5),
        updatedAt: iso(1),
        quoteCount: 1,
        quotes: [{ id: -9, proId: -11, proName: 'Alex Morgan', businessName: 'Morgan Plumbing Co.', amount: 17000, status: 'accepted', createdAt: iso(4) }],
      },
      {
        id: -202,
        title: 'Repaint living room walls and ceiling',
        category: 'painting-decorating',
        description: 'Living room needs two coats on walls and ceiling. Walls will be off-white, ceiling white. Furniture can be moved to the center.',
        location: 'Westminster, Greater London, SW1A 0AA',
        budgetMin: 25000,
        budgetMax: 45000,
        preferredTiming: 'flexible',
        status: 'in_progress',
        createdAt: iso(7),
        updatedAt: iso(2),
        quoteCount: 1,
        quotes: [{ id: -10, proId: -13, proName: 'Daniel Okafor', businessName: 'FixRight Home Services', amount: 32000, status: 'accepted', createdAt: iso(6) }],
      },
      {
        id: -203,
        title: 'Replace faulty outdoor security light',
        category: 'electrical',
        description: 'Outdoor motion-sensor security light has stopped working. May need replacement fitting and a quick wiring check.',
        location: 'Croydon, Greater London, CR0 1YD',
        budgetMin: 8000,
        budgetMax: 16000,
        preferredTiming: 'asap',
        status: 'in_progress',
        createdAt: iso(3),
        updatedAt: iso(0),
        quoteCount: 1,
        quotes: [{ id: -11, proId: -12, proName: 'Sarah Khan', businessName: 'BrightSpark Electrics', amount: 10000, status: 'accepted', createdAt: iso(2) }],
      },
    ]

    allJobs = [...demoQuoted, ...demoInProgress]
  }

  const tenMinutesAgo = Date.now() - 10 * 60 * 1000
  const activeJobs = allJobs.filter((job) => job.status === 'active')
  const quotedJobs = allJobs.filter((job) => job.status === 'quoted')
  const inProgressJobs = allJobs.filter((job) => job.status === 'in_progress')
  const cancelledJobs = allJobs.filter((job) => job.status === 'cancelled' && job.cancelledAt && new Date(job.cancelledAt).getTime() >= tenMinutesAgo)

  return {
    profile: {
      id: profileRow.id, email: profileRow.email, name: profileRow.name, phone: profileRow.phone, location: profileRow.location, avatar: profileRow.avatar, role: profileRow.role,
      emailVerified: profileRow.emailVerifiedAt !== null, phoneVerified: profileRow.phoneVerifiedAt !== null, marketingOptIn: profileRow.marketingOptIn, memberSince: profileRow.createdAt?.toISOString() ?? null,
    },
    activeJobs,
    quotedJobs,
    inProgressJobs,
    cancelledJobs,
    allJobs,
    recentMessages: recentMessages.map((message) => ({ ...message, readAt: message.readAt?.toISOString() ?? null, createdAt: message.createdAt.toISOString() })),
    stats: { active: activeJobs.length, quoted: quotedJobs.length, inProgress: inProgressJobs.length, unreadMessages: unreadRows[0]?.count ?? 0 },
  }
})
