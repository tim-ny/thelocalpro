import { and, eq, isNull } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { messages } from '../../db/schema'
import { proHasQuotedOnCustomerJob } from '../../utils/inbox'

const bodySchema = z.object({ jobId: z.uuid(), proId: z.uuid() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const customerId = session.user.id
  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Valid job + pro ids are required.' })
  const { jobId, proId } = parsed.data
  if (!(await proHasQuotedOnCustomerJob(customerId, jobId, proId))) throw createError({ statusCode: 403, statusMessage: 'That pro hasn’t quoted on this job.' })

  const db = useDb()
  await db.update(messages).set({ readAt: new Date() }).where(and(eq(messages.jobId, jobId), eq(messages.senderId, proId), eq(messages.recipientId, customerId), isNull(messages.readAt)))
  return { read: true }
})
