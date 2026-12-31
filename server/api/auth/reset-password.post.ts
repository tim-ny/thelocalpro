import { and, eq, gt, isNull } from 'drizzle-orm'
import { useDb } from '../../db'
import { passwordResetTokens, users } from '../../db/schema'
import { resetPasswordSchema } from '../../../shared/schemas/auth'
import { clientIp, enforceRateLimit } from '../../utils/rate-limit'
import { sha256 } from '../../utils/verification'

export default defineEventHandler(async (event) => {
  await enforceRateLimit(event, 'reset-password', clientIp(event), 10, 15 * 60)

  const parsed = resetPasswordSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Please check your password details and try again.',
      data: { issues: parsed.error.issues.map(issue => ({ path: issue.path, message: issue.message })) },
    })
  }

  const tokenHash = sha256(parsed.data.token.trim())
  const db = useDb()
  const now = new Date()

  const [row] = await db
    .select({ id: passwordResetTokens.id, userId: passwordResetTokens.userId })
    .from(passwordResetTokens)
    .where(and(
      eq(passwordResetTokens.tokenHash, tokenHash),
      isNull(passwordResetTokens.usedAt),
      gt(passwordResetTokens.expiresAt, now),
    ))
    .limit(1)

  if (!row) {
    throw createError({ statusCode: 400, statusMessage: 'This reset link is invalid or has expired.' })
  }

  const password = await hashPassword(parsed.data.password)
  await db.update(users).set({ password }).where(eq(users.id, row.userId))
  await db.update(passwordResetTokens).set({ usedAt: now }).where(eq(passwordResetTokens.id, row.id))
  await db.delete(passwordResetTokens).where(and(eq(passwordResetTokens.userId, row.userId), isNull(passwordResetTokens.usedAt)))

  return { ok: true }
})
