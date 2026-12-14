import { and, eq } from 'drizzle-orm'
import { useDb } from '../db'
import { jobs, quotes } from '../db/schema'
import { asUserId } from './verification'

export async function proHasQuotedOnCustomerJob(customerId: string | number, jobId: string | number, proId: string | number): Promise<boolean> {
  const db = useDb()
  const rows = await db
    .select({ id: quotes.id })
    .from(quotes)
    .innerJoin(jobs, eq(quotes.jobId, jobs.id))
    .where(and(eq(quotes.jobId, asUserId(jobId)), eq(quotes.proId, asUserId(proId)), eq(jobs.userId, asUserId(customerId))))
    .limit(1)
  return Boolean(rows[0])
}
