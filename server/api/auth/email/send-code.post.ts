import { eq } from 'drizzle-orm'
import { useDb } from '../../../db'
import { users } from '../../../db/schema'
import { clientIp, enforceRateLimit } from '../../../utils/rate-limit'
import { asUserId, createEmailCodeVerification } from '../../../utils/verification'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'email-send-code', `${userId}:${clientIp(event)}`, 5, 60 * 60)

  const db = useDb()
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1)
  if (!user) throw createError({ statusCode: 404, statusMessage: 'Account not found' })
  if (user.emailVerifiedAt) return { verified: true, alreadyVerified: true }

  const result = await createEmailCodeVerification(user)
  return { verified: false, dispatched: result.delivered }
})
