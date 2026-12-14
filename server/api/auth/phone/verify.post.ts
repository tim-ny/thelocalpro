import { and, desc, eq, gt, isNull, sql } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../../db'
import { users, verificationCodes } from '../../../db/schema'
import { checkRateLimit, clientIp, rateLimitKey } from '../../../utils/rate-limit'
import { asUserId, hashVerificationCode, PHONE_VERIFICATION_MAX_ATTEMPTS, safeEqualHex } from '../../../utils/verification'

const schema = z.object({ code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code.') })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const rateKey = rateLimitKey('phone-verify-attempt', `${userId}:${clientIp(event)}`)
  const rateLimit = await checkRateLimit(rateKey, 20, 60 * 60)
  if (!rateLimit.allowed) throw createError({ statusCode: 429, statusMessage: 'Too many attempts. Please try again later.' })

  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Enter the 6-digit code.' })

  const db = useDb()
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1)
  if (!user) throw createError({ statusCode: 404, statusMessage: 'Account not found' })
  if (user.phoneVerifiedAt) return { verified: true, alreadyVerified: true }
  if (!user.phone) throw createError({ statusCode: 422, statusMessage: 'Add a phone number before verifying.' })

  const now = new Date()
  const [challenge] = await db
    .select()
    .from(verificationCodes)
    .where(
      and(
        eq(verificationCodes.userId, userId),
        eq(verificationCodes.channel, 'phone'),
        eq(verificationCodes.target, user.phone),
        isNull(verificationCodes.usedAt),
        gt(verificationCodes.expiresAt, now),
      ),
    )
    .orderBy(desc(verificationCodes.createdAt))
    .limit(1)

  if (!challenge) throw createError({ statusCode: 410, statusMessage: 'Code is invalid or expired. Request a new code.' })
  if (challenge.attempts >= PHONE_VERIFICATION_MAX_ATTEMPTS) {
    throw createError({ statusCode: 429, statusMessage: 'Too many attempts. Request a new code.' })
  }

  const providedHash = hashVerificationCode(user.phone, parsed.data.code)
  if (!safeEqualHex(challenge.codeHash, providedHash)) {
    await db
      .update(verificationCodes)
      .set({ attempts: sql`${verificationCodes.attempts} + 1` })
      .where(eq(verificationCodes.id, challenge.id))

    throw createError({ statusCode: 422, statusMessage: 'That code isn’t correct. Check it and try again.' })
  }

  const consumed = await db
    .update(verificationCodes)
    .set({ usedAt: now })
    .where(and(eq(verificationCodes.id, challenge.id), isNull(verificationCodes.usedAt), eq(verificationCodes.codeHash, providedHash)))
    .returning({ id: verificationCodes.id })

  if (!consumed[0]) throw createError({ statusCode: 410, statusMessage: 'Code is invalid or expired. Request a new code.' })

  await db.update(users).set({ phoneVerifiedAt: now }).where(eq(users.id, userId))
  return { verified: true }
})
