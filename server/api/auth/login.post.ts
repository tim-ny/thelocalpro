import { eq } from 'drizzle-orm'
import { useDb } from '../../db'
import { users } from '../../db/schema'
import { loginSchema } from '../../../shared/schemas/auth'
import { clearRateLimit, clientIp, enforceRateLimit } from '../../utils/rate-limit'

let dummyPasswordHashPromise: Promise<string> | undefined

function getDummyPasswordHash(): Promise<string> {
  dummyPasswordHashPromise ??= hashPassword('not-a-real-user-password')
  return dummyPasswordHashPromise
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = loginSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Enter a valid email and password.',
    })
  }

  const input = parsed.data
  const email = input.email.trim().toLowerCase()
  const rateLimitKey = await enforceRateLimit(event, 'login', `${clientIp(event)}:${email}`, 10, 15 * 60)
  const db = useDb()
  let user: typeof users.$inferSelect | undefined

  try {
    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1)
    user = rows[0]
  }
  catch (error) {
    console.error('[auth/login] database query failed', error)
    throw createError({ statusCode: 503, statusMessage: 'We couldn’t sign you in. Please try again.' })
  }

  const password = user?.password
  let passwordValid: boolean

  try {
    passwordValid = await verifyPassword(password ?? (await getDummyPasswordHash()), input.password)
  }
  catch {
    passwordValid = false
  }

  if (!user || !password || !passwordValid) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid email or password.' })
  }

  if (user.isDisabled) {
    throw createError({ statusCode: 403, statusMessage: 'This account has been disabled. Contact support.' })
  }

  // Transparently upgrade password hashes when scrypt parameters are strengthened.
  if (passwordNeedsReHash(password)) {
    try {
      await db
        .update(users)
        .set({ password: await hashPassword(input.password) })
        .where(eq(users.id, user.id))
    }
    catch (error) {
      // Rehashing must not lock out an otherwise valid customer.
      console.error('[auth/login] password rehash failed', error)
    }
  }

  const sessionUser = {
    id: String(user.id),
    email: user.email,
    name: user.name,
    role: user.role,
    avatar: user.avatar,
  }

  const maxAge = input.remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7

  await clearRateLimit(rateLimitKey).catch(() => {})

  await replaceUserSession(
    event,
    {
      user: sessionUser,
      loggedInAt: new Date().toISOString(),
      loginMethod: 'password',
    },
    { maxAge },
  )

  return { user: sessionUser }
})
