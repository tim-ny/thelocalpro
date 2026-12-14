import { eq } from 'drizzle-orm'
import { useDb } from '../../../db'
import { users } from '../../../db/schema'
import { clientIp, enforceRateLimit } from '../../../utils/rate-limit'
import { asUserId, createPhoneVerification } from '../../../utils/verification'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'phone-send-code', `${userId}:${clientIp(event)}`, 5, 60 * 60)

  const db = useDb()
  const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1)
  const user = rows[0]
  if (!user) throw createError({ statusCode: 404, statusMessage: 'Account not found' })
  if (user.phoneVerifiedAt) return { verified: true, alreadyVerified: true }
  if (!user.phone?.trim()) throw createError({ statusCode: 422, statusMessage: 'Add a phone number before requesting verification.' })

  const result = await createPhoneVerification(user)
  return { verified: false, dispatched: result.delivered }
})
