import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { users } from '../../db/schema'
import { asUserId } from '../../utils/verification'
import { enforceRateLimit, clientIp } from '../../utils/rate-limit'

const schema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.'),
  newPassword: z.string().min(8, 'Use at least 8 characters.').max(128),
  confirmPassword: z.string().min(1, 'Confirm your new password.'),
}).refine((v) => v.newPassword === v.confirmPassword, { message: 'Passwords don’t match.', path: ['confirmPassword'] })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'change-password', `${userId}:${clientIp(event)}`, 10, 60 * 60)

  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: parsed.error.issues[0]?.message || 'Invalid password details.' })

  const db = useDb()
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1)
  if (!user?.password) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  const ok = await verifyPassword(user.password, parsed.data.currentPassword)
  if (!ok) throw createError({ statusCode: 401, statusMessage: 'Current password is incorrect.' })

  const hashed = await hashPassword(parsed.data.newPassword)
  await db.update(users).set({ password: hashed }).where(eq(users.id, userId))

  return { changed: true }
})
