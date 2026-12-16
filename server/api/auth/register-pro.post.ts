import { users } from '../../db/schema'
import { useDb } from '../../db'
import { proRegistrationSchema } from '../../../shared/schemas/pro'
import { clientIp, enforceRateLimit } from '../../utils/rate-limit'
import { createEmailVerification, createPhoneVerification } from '../../utils/verification'

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && (error as { code?: string }).code === '23505'
}

export default defineEventHandler(async (event) => {
  await enforceRateLimit(event, 'register-pro', clientIp(event), 5, 60 * 60)

  const parsed = proRegistrationSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 422, statusMessage: parsed.error.issues[0]?.message || 'Please check your details and try again.' })
  }

  const input = parsed.data
  const email = input.email.trim().toLowerCase()
  const password = await hashPassword(input.password)

  let inserted: typeof users.$inferSelect | undefined
  try {
    const db = useDb()
    const rows = await db.insert(users).values({
      email,
      name: input.ownerName.trim(),
      role: 'business',
      password,
      phone: input.phone.trim(),
      termsAcceptedAt: new Date(),
    }).returning()
    inserted = rows[0]
  } catch (error) {
    if (isUniqueViolation(error)) throw createError({ statusCode: 409, statusMessage: 'An account with that email already exists.' })
    throw createError({ statusCode: 500, statusMessage: 'We couldn’t create your account. Please try again.' })
  }
  if (!inserted) throw createError({ statusCode: 500, statusMessage: 'We couldn’t create your account. Please try again.' })

  await replaceUserSession(event, {
    user: { id: String(inserted.id), email: inserted.email, name: inserted.name, role: inserted.role, avatar: inserted.avatar },
    loggedInAt: new Date().toISOString(),
    loginMethod: 'password',
  })

  let emailVerificationSent = false
  let phoneVerificationSent = false
  try { emailVerificationSent = (await createEmailVerification(inserted)).delivered } catch (e) { console.error('[auth/register-pro] email verification failed', e) }
  try { phoneVerificationSent = (await createPhoneVerification(inserted)).delivered } catch (e) { console.error('[auth/register-pro] phone verification failed', e) }

  return { user: { id: String(inserted.id), email: inserted.email, name: inserted.name, role: inserted.role }, verification: { emailVerificationSent, phoneVerificationSent } }
})
