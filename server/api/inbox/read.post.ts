import { and, eq, isNull } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, messages } from '../../db/schema'
import { canAccessJobConversation } from '../../utils/inbox'
import { asUserId } from '../../utils/verification'

const bodySchema = z.object({ jobId: z.coerce.number().int().positive(), proId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const parsed = bodySchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Valid job + pro ids are required.' })
  const { jobId, proId } = parsed.data
  if (!(await canAccessJobConversation(userId, jobId, proId))) throw createError({ statusCode: 403, statusMessage: 'You do not have access to this conversation.' })

  const db = useDb()
  const [job] = await db.select({ userId: jobs.userId }).from(jobs).where(eq(jobs.id, jobId)).limit(1)
  if (!job) throw createError({ statusCode: 404, statusMessage: 'Job not found.' })
  const otherUserId = userId === job.userId ? proId : job.userId

  await db.update(messages).set({ readAt: new Date() }).where(and(eq(messages.jobId, jobId), eq(messages.senderId, otherUserId), eq(messages.recipientId, userId), isNull(messages.readAt)))
  return { read: true }
})
