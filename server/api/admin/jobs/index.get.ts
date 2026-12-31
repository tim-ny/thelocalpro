import { desc, eq, ilike, or } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { jobs, users } from '../../../db/schema'

const schema = z.object({ q: z.string().optional().default(''), limit: z.coerce.number().int().min(1).max(200).optional().default(100) })
export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const parsed = schema.safeParse(getQuery(event))
  const q = parsed.success ? parsed.data.q : ''
  const limit = parsed.success ? parsed.data.limit : 100
  const db = useDb()
  const rows = await db.select({
    id: jobs.id, title: jobs.title, category: jobs.category, specialization: jobs.specialization, location: jobs.location,
    status: jobs.status, isDisabled: jobs.isDisabled, createdAt: jobs.createdAt, customerName: users.name, customerEmail: users.email,
  }).from(jobs).leftJoin(users, eq(jobs.userId, users.id))
    .where(q ? or(ilike(jobs.title, `%${q}%`), ilike(jobs.location, `%${q}%`), ilike(users.email, `%${q}%`)) : undefined)
    .orderBy(desc(jobs.createdAt)).limit(limit)
  return { jobs: rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })) }
})
