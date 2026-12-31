import { and, desc, eq, ilike, inArray, or } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { businesses, jobs, quotes, users } from '../../../db/schema'

const schema = z.object({ q: z.string().optional().default(''), limit: z.coerce.number().int().min(1).max(200).optional().default(100) })

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const parsed = schema.safeParse(getQuery(event))
  const q = parsed.success ? parsed.data.q : ''
  const limit = parsed.success ? parsed.data.limit : 100
  const db = useDb()

  const rows = await db.select({
    id: jobs.id,
    title: jobs.title,
    category: jobs.category,
    specialization: jobs.specialization,
    location: jobs.location,
    status: jobs.status,
    isDisabled: jobs.isDisabled,
    createdAt: jobs.createdAt,
    customerName: users.name,
    customerEmail: users.email,
  }).from(jobs)
    .leftJoin(users, eq(jobs.userId, users.id))
    .where(q ? or(ilike(jobs.title, `%${q}%`), ilike(jobs.location, `%${q}%`), ilike(users.email, `%${q}%`), ilike(users.name, `%${q}%`)) : undefined)
    .orderBy(desc(jobs.createdAt)).limit(limit)

  const jobIds = rows.map(r => r.id)
  const accepted = jobIds.length
    ? await db.select({
        jobId: quotes.jobId,
        proName: users.name,
        proEmail: users.email,
        businessName: businesses.businessName,
      }).from(quotes)
        .innerJoin(users, eq(quotes.proId, users.id))
        .leftJoin(businesses, eq(businesses.userId, users.id))
        .where(and(eq(quotes.status, 'accepted'), inArray(quotes.jobId, jobIds)))
    : []
  const byJob = new Map<number, { proName: string | null; proEmail: string; businessName: string | null }>()
  for (const a of accepted) byJob.set(a.jobId, { proName: a.proName, proEmail: a.proEmail, businessName: a.businessName })

  return { jobs: rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString(), assignedPro: byJob.get(r.id) || null })) }
})
