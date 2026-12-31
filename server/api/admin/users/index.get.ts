import { and, count, desc, eq, ilike, inArray, or, sql } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { businesses, jobs, quotes, users } from '../../../db/schema'

const schema = z.object({
  role: z.enum(['customer', 'business', 'admin']).optional(),
  q: z.string().optional().default(''),
  limit: z.coerce.number().int().min(1).max(200).optional().default(100),
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const parsed = schema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid query.' })
  const { role, q, limit } = parsed.data
  const db = useDb()
  const conditions = []
  if (role) conditions.push(eq(users.role, role))
  if (q) conditions.push(or(ilike(users.name, `%${q}%`), ilike(users.email, `%${q}%`)))

  const rows = await db.select({
    id: users.id, name: users.name, email: users.email, role: users.role, phone: users.phone, location: users.location,
    isDisabled: users.isDisabled, emailVerifiedAt: users.emailVerifiedAt, kycStatus: users.kycStatus, createdAt: users.createdAt,
  }).from(users).where(conditions.length ? and(...conditions) : undefined).orderBy(desc(users.createdAt)).limit(limit)

  const ids = rows.map(r => r.id)
  let jobCounts: Array<{ userId: number; posted: number | string }> = []
  let quoteCounts: Array<{ proId: number; quoted: number | string; won: number | string }> = []
  let bizRows: Array<{ userId: number; businessName: string; id: number }> = []
  if (ids.length) {
    try { jobCounts = await db.select({ userId: jobs.userId, posted: count() }).from(jobs).where(inArray(jobs.userId, ids)).groupBy(jobs.userId) as any } catch {}
    try { quoteCounts = await db.select({ proId: quotes.proId, quoted: count(), won: sql<number>`count(*) filter (where ${quotes.status} = 'accepted')::int` }).from(quotes).where(inArray(quotes.proId, ids)).groupBy(quotes.proId) as any } catch {}
    try { bizRows = await db.select({ userId: businesses.userId, businessName: businesses.businessName, id: businesses.id }).from(businesses).where(inArray(businesses.userId, ids)) as any } catch {}
  }

  const jobMap = new Map((jobCounts || []).map((r: any) => [r.userId, Number(r.posted)]))
  const quoteMap = new Map((quoteCounts || []).map((r: any) => [r.proId, { quoted: Number(r.quoted), won: Number(r.won) }]))
  const bizMap = new Map((bizRows || []).map((r: any) => [r.userId, r]))

  return {
    users: rows.map(r => ({
      ...r,
      emailVerifiedAt: r.emailVerifiedAt?.toISOString() ?? null,
      createdAt: r.createdAt.toISOString(),
      postedJobs: jobMap.get(r.id) ?? 0,
      quotedJobs: quoteMap.get(r.id)?.quoted ?? 0,
      jobsWon: quoteMap.get(r.id)?.won ?? 0,
      businessName: bizMap.get(r.id)?.businessName ?? null,
      businessId: bizMap.get(r.id)?.id ?? null,
    }))
  }
})
