import { desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../db'
import { reviews } from '../db/schema'

const schema = z.object({
  jobId: z.coerce.number().int().positive().optional(),
  proId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const parsed = schema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid query.' })
  const { jobId, proId } = parsed.data
  if (!jobId && !proId) return { reviews: [] }

  const db = useDb()
  if (jobId) {
    const rows = await db.select().from(reviews).where(eq(reviews.jobId, jobId)).limit(1)
    return { reviews: rows }
  }
  const rows = await db.select().from(reviews).where(eq(reviews.proId, proId!)).orderBy(desc(reviews.createdAt)).limit(50)
  return { reviews: rows }
})
