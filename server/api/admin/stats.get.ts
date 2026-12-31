import { count, eq, sql } from 'drizzle-orm'
import { requireAdminSession } from '../../utils/admin'
import { useDb } from '../../db'
import { businesses, jobs, users } from '../../db/schema'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const db = useDb()
  const [[customers], [pros], [admins], [businessRows], [jobRows]] = await Promise.all([
    db.select({ value: count() }).from(users).where(eq(users.role, 'customer')),
    db.select({ value: count() }).from(users).where(eq(users.role, 'business')),
    db.select({ value: count() }).from(users).where(eq(users.role, 'admin')),
    db.select({ value: count() }).from(businesses),
    db.select({ value: count() }).from(jobs),
  ])
  const byStatus = await db.select({ status: jobs.status, value: count() }).from(jobs).groupBy(jobs.status)
  return {
    stats: {
      customers: Number(customers?.value ?? 0),
      pros: Number(pros?.value ?? 0),
      admins: Number(admins?.value ?? 0),
      businesses: Number(businessRows?.value ?? 0),
      jobs: Number(jobRows?.value ?? 0),
      jobsByStatus: Object.fromEntries(byStatus.map(r => [r.status, Number(r.value)])),
    }
  }
})
