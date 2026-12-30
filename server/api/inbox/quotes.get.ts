import { and, desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, quotes } from '../../db/schema'
import { asUserId } from '../../utils/verification'

const schema = z.object({
  proId: z.coerce.number().int().positive(),
  customerId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const parsed = schema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid query.' })
  const { proId } = parsed.data
  let customerId = parsed.data.customerId
  if (!customerId && userId !== proId) customerId = userId
  if (!customerId) throw createError({ statusCode: 422, statusMessage: 'customerId is required.' })
  if (userId !== customerId && userId !== proId) throw createError({ statusCode: 403, statusMessage: 'Access denied.' })

  const db = useDb()
  const rows = await db.select({
    id: quotes.id,
    jobId: quotes.jobId,
    jobTitle: jobs.title,
    amount: quotes.amount,
    status: quotes.status,
    createdAt: quotes.createdAt,
  }).from(quotes)
    .innerJoin(jobs, eq(quotes.jobId, jobs.id))
    .where(and(eq(quotes.proId, proId), eq(jobs.userId, customerId)))
    .orderBy(desc(quotes.createdAt))
    .limit(50)

  return { quotes: rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })) }
})
