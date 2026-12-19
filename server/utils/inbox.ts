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

export async function canAccessJobConversation(sessionUserId: string | number, jobId: string | number, proId: string | number): Promise<boolean> {
  const uid = asUserId(sessionUserId)
  // Customer viewing conversation with pro
  if (await proHasQuotedOnCustomerJob(uid, jobId, proId)) return true
  // Pro viewing conversation for their own quote
  const db = useDb()
  const rows = await db
    .select({ id: quotes.id })
    .from(quotes)
    .innerJoin(jobs, eq(quotes.jobId, jobs.id))
    .where(and(eq(quotes.jobId, asUserId(jobId)), eq(quotes.proId, uid), eq(quotes.proId, asUserId(proId))))
    .limit(1)
  return Boolean(rows[0])
}
