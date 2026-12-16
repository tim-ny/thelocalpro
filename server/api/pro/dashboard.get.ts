import { and, desc, eq, inArray, ne, sql } from 'drizzle-orm'
import { useDb } from '../../db'
import { jobs, jobMatches, locations, messages, quotes, businesses, users, workCategories } from '../../db/schema'
import { asUserId } from '../../utils/verification'
import { getActiveBusinessContext } from '../../utils/business-access'

function safeJsonNumberArray(value: string | null | undefined): number[] {
  try { const parsed = JSON.parse(value || '[]'); return Array.isArray(parsed) ? parsed.filter((v) => Number.isInteger(v)) : [] } catch { return [] }
}


export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'business') throw createError({ statusCode: 403, statusMessage: 'Business account required.' })
  const userId = asUserId(session.user.id)
  const db = useDb()

  const [user] = await db.select({ id: users.id, name: users.name, email: users.email }).from(users).where(eq(users.id, userId)).limit(1)
  if (!user) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  const ctx = await getActiveBusinessContext(userId, (session as any).activeBusinessId)
  const rows = ctx.list
  const profile = ctx.active

  let category: { id: number; name: string; slug: string } | null = null
  let businessCoords: { lat: number; lng: number } | null = null
  if (profile?.categoryId) {
    category = (await db.select({ id: workCategories.id, name: workCategories.name, slug: workCategories.slug }).from(workCategories).where(eq(workCategories.id, profile.categoryId)).limit(1))[0] || null
  }
  if (profile?.locationId) {
    const loc = (await db.select({ latitude: locations.latitude, longitude: locations.longitude }).from(locations).where(eq(locations.id, profile.locationId)).limit(1))[0]
    if (loc) businessCoords = { lat: Number(loc.latitude), lng: Number(loc.longitude) }
  }
  const radiusKm = profile?.serviceRadiusKm ?? 5

  let eligibleJobs: any[] = []
  if (profile) {
    // Use stored matches (created when job is posted) for this business.
    const matched = await db
      .select({
        id: jobs.id, title: jobs.title, category: jobs.category, description: jobs.description, location: jobs.location,
        budgetMin: jobs.budgetMin, budgetMax: jobs.budgetMax, preferredTiming: jobs.preferredTiming, status: jobs.status, createdAt: jobs.createdAt, updatedAt: jobs.updatedAt,
        distanceKm: jobMatches.distanceKm, score: jobMatches.score,
      })
      .from(jobMatches)
      .innerJoin(jobs, eq(jobMatches.jobId, jobs.id))
      .where(and(eq(jobMatches.businessId, profile.id), eq(jobs.status, 'active'), ne(jobs.userId, userId)))
      .orderBy(desc(jobMatches.score), desc(jobs.createdAt))
      .limit(50)
    eligibleJobs = matched
  }

  const proQuotes = await db.select({ jobId: quotes.jobId, status: quotes.status, amount: quotes.amount, createdAt: quotes.createdAt }).from(quotes).where(eq(quotes.proId, userId))
  const quotedJobIds = proQuotes.filter(q => q.status === 'pending' || q.status === 'accepted').map(q => q.jobId)
  const handledJobIds = [...new Set(proQuotes.map(q => q.jobId))]

  let quotedJobs: any[] = []
  let inProgressJobs: any[] = []
  let handledJobs: any[] = []
  if (handledJobIds.length) {
    const rows = await db.select().from(jobs).where(inArray(jobs.id, handledJobIds)).orderBy(desc(jobs.updatedAt))
    const byId = new Map(rows.map(r => [r.id, r]))
    quotedJobs = quotedJobIds.map(id => byId.get(id)).filter((j): any => !!j && j.status !== 'in_progress' && j.status !== 'completed' && j.status !== 'cancelled')
    inProgressJobs = rows.filter(j => j.status === 'in_progress')
    handledJobs = rows.map(j => {
      const myQuote = proQuotes.find(q => q.jobId === j.id)
      return { ...j, myQuoteAmount: myQuote?.amount ?? null, myQuoteStatus: myQuote?.status ?? null }
    })
  }

  const recentMessages = await db.select().from(messages).where(eq(messages.recipientId, userId)).orderBy(desc(messages.createdAt)).limit(10)
  const unreadRows = await db.select({ count: sql<number>`count(*)::int` }).from(messages).where(and(eq(messages.recipientId, userId), sql`${messages.readAt} is null`))

  return {
    business: { id: profile?.id ?? null, name: profile?.businessName || 'Your business', logo: profile?.logo || null, location: profile?.location || null, category: category?.name || null, serviceRadiusKm: radiusKm },
    businesses: rows.map(b => ({ id: b.id, name: b.businessName, logo: b.logo, location: b.location })),
    activeBusinessId: profile?.id ?? null,
    owner: { name: user.name, email: user.email },
    eligibleJobs,
    quotedJobs,
    inProgressJobs,
    handledJobs,
    recentMessages,
    stats: { eligible: eligibleJobs.length, quoted: quotedJobs.length, inProgress: inProgressJobs.length, unreadMessages: Number(unreadRows[0]?.count ?? 0) },
    permissions: { isOwner: ctx.isOwner, canManageBusiness: ctx.canManageBusiness, canManageJobs: ctx.canManageJobs, canMessage: ctx.canMessage, canViewFinancials: ctx.canViewFinancials },
  }
})
