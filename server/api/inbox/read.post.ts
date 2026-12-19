import { and, eq, inArray, isNull } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, messages, quotes } from '../../db/schema'
import { asUserId } from '../../utils/verification'

const bodySchema = z.object({
  jobId: z.coerce.number().int().min(0).optional().default(0),
  proId: z.coerce.number().int().positive(),
  customerId: z.coerce.number().int().positive().optional(),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Valid ids are required.' })
  const { jobId, proId } = parsed.data
  const db = useDb()

  let customerId = parsed.data.customerId
  if (!customerId && userId !== proId) customerId = userId
  if (!customerId) throw createError({ statusCode: 422, statusMessage: 'customerId is required.' })
  if (userId !== customerId && userId !== proId) throw createError({ statusCode: 403, statusMessage: 'You do not have access to this conversation.' })

  const accessRows = await db
    .select({ jobId: quotes.jobId })
    .from(quotes)
    .innerJoin(jobs, eq(quotes.jobId, jobs.id))
    .where(and(eq(quotes.proId, proId), eq(jobs.userId, customerId)))
    .limit(200)
  if (!accessRows.length) throw createError({ statusCode: 403, statusMessage: 'You do not have access to this conversation.' })

  const allowedJobIds = accessRows.map(r => r.jobId)
  const targetJobIds = jobId && jobId > 0 ? [jobId] : allowedJobIds
  if (jobId && jobId > 0 && !allowedJobIds.includes(jobId)) throw createError({ statusCode: 403, statusMessage: 'You do not have access to this conversation.' })

  const otherUserId = userId === customerId ? proId : customerId
  await db.update(messages).set({ readAt: new Date() }).where(and(inArray(messages.jobId, targetJobIds), eq(messages.senderId, otherUserId), eq(messages.recipientId, userId), isNull(messages.readAt)))
  return { read: true }
})
