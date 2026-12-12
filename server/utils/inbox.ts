import { and, eq } from 'drizzle-orm'
import { useDb } from '../db'
import { jobs, quotes } from '../db/schema'

export async function proHasQuotedOnCustomerJob(customerId: string, jobId: string, proId: string): Promise<boolean> {
  const db = useDb()
  const rows = await db
    .select({ id: quotes.id })
    .from(quotes)
    .innerJoin(jobs, eq(quotes.jobId, jobs.id))
    .where(and(eq(quotes.jobId, jobId), eq(quotes.proId, proId), eq(jobs.customerId, customerId)))
    .limit(1)
  return Boolean(rows[0])
}
