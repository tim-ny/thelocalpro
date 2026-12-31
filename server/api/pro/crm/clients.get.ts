import { desc, eq } from 'drizzle-orm'
import { useDb } from '../../../db'
import { jobs, quotes, users } from '../../../db/schema'
import { requireBusinessSession } from '../../../utils/business-access'

export default defineEventHandler(async (event) => {
  const { userId } = await requireBusinessSession(event, 'manage_jobs')
  const db = useDb()
  const rows = await db.selectDistinct({
    customerId: users.id,
    name: users.name,
    email: users.email,
    lastJobId: jobs.id,
    lastJobTitle: jobs.title,
    lastJobStatus: jobs.status,
  }).from(quotes)
    .innerJoin(jobs, eq(quotes.jobId, jobs.id))
    .innerJoin(users, eq(jobs.userId, users.id))
    .where(eq(quotes.proId, userId))
    .orderBy(desc(jobs.createdAt))
    .limit(100)
  return { clients: rows }
})
