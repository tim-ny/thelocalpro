import { and, eq, gt, isNull } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { users, verificationCodes } from '../../db/schema'
import { checkRateLimit, clientIp, rateLimitKey } from '../../utils/rate-limit'
import { sha256 } from '../../utils/verification'

const schema = z.object({ token: z.string().trim().min(1).max(256) })

export default defineEventHandler(async (event) => {
  const rateKey = rateLimitKey('verify-email', clientIp(event))
  const rateLimit = await checkRateLimit(rateKey, 30, 60 * 60)
  if (!rateLimit.allowed) throw createError({ statusCode: 429, statusMessage: 'Too many attempts. Please try again later.' })

  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Verification link is invalid or expired.' })

  const db = useDb()
  const now = new Date()
  const codeHash = sha256(parsed.data.token)

  const challenges = await db
    .update(verificationCodes)
    .set({ usedAt: now })
    .where(
      and(
        eq(verificationCodes.channel, 'email'),
        eq(verificationCodes.codeHash, codeHash),
        isNull(verificationCodes.usedAt),
        gt(verificationCodes.expiresAt, now),
      ),
    )
    .returning({ userId: verificationCodes.userId })

  const challenge = challenges[0]
  if (!challenge) throw createError({ statusCode: 410, statusMessage: 'Verification link is invalid or expired.' })

  await db.update(users).set({ emailVerifiedAt: now }).where(eq(users.id, challenge.userId))
  return { verified: true }
})
