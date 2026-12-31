import { desc, eq } from 'drizzle-orm'
import { requireAdminSession } from '../../../../utils/admin'
import { useDb } from '../../../../db'
import { jobs, quotes, users, businesses } from '../../../../db/schema'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid user.' })
  const db = useDb()

  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1)
  if (!user) throw createError({ statusCode: 404, statusMessage: 'User not found.' })

  const [business] = await db.select().from(businesses).where(eq(businesses.userId, id)).limit(1)

  const postedJobs = await db.select({
    id: jobs.id, title: jobs.title, status: jobs.status, category: jobs.category, location: jobs.location, createdAt: jobs.createdAt,
  }).from(jobs).where(eq(jobs.userId, id)).orderBy(desc(jobs.createdAt)).limit(50)

  const quoted = await db.select({
    quoteId: quotes.id, jobId: quotes.jobId, amount: quotes.amount, quoteStatus: quotes.status, createdAt: quotes.createdAt,
    jobTitle: jobs.title, jobStatus: jobs.status,
  }).from(quotes).innerJoin(jobs, eq(quotes.jobId, jobs.id)).where(eq(quotes.proId, id)).orderBy(desc(quotes.createdAt)).limit(50)

  return {
    user: {
      id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, location: user.location,
      isDisabled: user.isDisabled, createdAt: user.createdAt.toISOString(),
    },
    business: business ? { id: business.id, businessName: business.businessName, location: business.location, verificationStatus: business.verificationStatus } : null,
    postedJobs: postedJobs.map(j => ({ ...j, createdAt: j.createdAt.toISOString() })),
    quotes: quoted.map(q => ({ ...q, createdAt: q.createdAt.toISOString() })),
  }
})
