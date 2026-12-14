import { and, eq, isNull } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { messages } from '../../db/schema'
import { proHasQuotedOnCustomerJob } from '../../utils/inbox'
import { asUserId } from '../../utils/verification'

const bodySchema = z.object({ jobId: z.coerce.number().int().positive(), proId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Valid job + pro ids are required.' })
  const { jobId, proId } = parsed.data
  if (!(await proHasQuotedOnCustomerJob(userId, jobId, proId))) throw createError({ statusCode: 403, statusMessage: 'That pro hasn’t quoted on this job.' })

  const db = useDb()
  await db.update(messages).set({ readAt: new Date() }).where(and(eq(messages.jobId, jobId), eq(messages.senderId, proId), eq(messages.recipientId, userId), isNull(messages.readAt)))
  return { read: true }
})
