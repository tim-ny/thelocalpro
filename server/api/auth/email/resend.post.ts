import { useDb } from '../../../db'
import { users } from '../../../db/schema'
import { eq } from 'drizzle-orm'
import { clientIp, enforceRateLimit } from '../../../utils/rate-limit'
import { asUserId, createEmailVerification } from '../../../utils/verification'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'email-resend', `${userId}:${clientIp(event)}`, 3, 60 * 60)

  const db = useDb()
  const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1)
  const user = rows[0]
  if (!user) throw createError({ statusCode: 404, statusMessage: 'Account not found' })
  if (user.emailVerifiedAt) return { verified: true, alreadyVerified: true }

  const result = await createEmailVerification(user)
  return { verified: false, dispatched: result.delivered }
})
