import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, quotes } from '../../db/schema'
import { requireBusinessSession } from '../../utils/business-access'

const schema = z.object({
  jobId: z.coerce.number().int().positive(),
  amount: z.coerce.number().int().positive().max(100000000),
})

export default defineEventHandler(async (event) => {
  const { userId } = await requireBusinessSession(event, 'manage_jobs')
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid quote details.' })

  const db = useDb()
  const [job] = await db.select({ id: jobs.id, status: jobs.status }).from(jobs).where(eq(jobs.id, parsed.data.jobId)).limit(1)
  if (!job || job.status !== 'active') throw createError({ statusCode: 404, statusMessage: 'Job not available for quoting.' })

  const existing = await db.select({ id: quotes.id }).from(quotes).where(and(eq(quotes.jobId, job.id), eq(quotes.proId, userId))).limit(1)
  if (existing[0]) throw createError({ statusCode: 409, statusMessage: 'You already quoted this job.' })

  await db.insert(quotes).values({ jobId: job.id, proId: userId, amount: parsed.data.amount, status: 'pending' })
  return { ok: true }
})
