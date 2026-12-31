import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, proAvailability, quotes } from '../../db/schema'
import { asUserId } from '../../utils/verification'

const schema = z.object({ jobId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)

  const parsed = schema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid job.' })

  const db = useDb()
  const [job] = await db.select({ id: jobs.id, userId: jobs.userId }).from(jobs).where(eq(jobs.id, parsed.data.jobId)).limit(1)
  if (!job) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })

  const rows = await db.select({ proId: quotes.proId, status: quotes.status }).from(quotes).where(eq(quotes.jobId, job.id))
  const accepted = rows.find(r => r.status === 'accepted')
  const proId = (accepted || rows[0])?.proId
  if (!proId) return { availability: [] }

  const isCustomerOwner = session.user.role === 'customer' && job.userId === userId
  const isQuotedPro = session.user.role === 'business' && rows.some(r => r.proId === userId)
  if (!isCustomerOwner && !isQuotedPro) {
    throw createError({ statusCode: 403, statusMessage: 'Access denied.' })
  }

  const slots = await db.select().from(proAvailability).where(and(eq(proAvailability.userId, proId), eq(proAvailability.enabled, true)))
  return { availability: slots.map(s => ({ dayOfWeek: s.dayOfWeek, startTime: s.startTime, endTime: s.endTime })) }
})
