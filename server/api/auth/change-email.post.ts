import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { users } from '../../db/schema'
import { asUserId, createEmailVerification } from '../../utils/verification'
import { enforceRateLimit, clientIp } from '../../utils/rate-limit'

const schema = z.object({
  email: z.string().trim().email('Enter a valid email address.').max(320),
  password: z.string().min(1, 'Enter your password.'),
})

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && (error as { code?: string }).code === '23505'
}

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'change-email', `${userId}:${clientIp(event)}`, 10, 60 * 60)

  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: parsed.error.issues[0]?.message || 'Invalid details.' })

  const db = useDb()
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1)
  if (!user?.password) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  const ok = await verifyPassword(user.password, parsed.data.password)
  if (!ok) throw createError({ statusCode: 401, statusMessage: 'Password is incorrect.' })

  const nextEmail = parsed.data.email.trim().toLowerCase()
  if (nextEmail === user.email.toLowerCase()) {
    return { email: user.email, emailVerificationSent: false, changed: false }
  }

  let updated: typeof users.$inferSelect | undefined
  try {
    const rows = await db
      .update(users)
      .set({ email: nextEmail, emailVerifiedAt: null })
      .where(eq(users.id, userId))
      .returning()
    updated = rows[0]
  } catch (error) {
    if (isUniqueViolation(error)) throw createError({ statusCode: 409, statusMessage: 'An account with that email already exists.' })
    throw error
  }
  if (!updated) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  await replaceUserSession(event, { ...session, user: { ...session.user, email: updated.email } })

  let emailVerificationSent = false
  try {
    const result = await createEmailVerification(updated)
    emailVerificationSent = result.delivered
  } catch (error) {
    console.error('[auth/change-email] verification dispatch failed', error)
  }

  return { email: updated.email, emailVerificationSent, changed: true }
})
