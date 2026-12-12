import { users } from '../../db/schema'
import { useDb } from '../../db'
import { customerRegistrationSchema } from '../../../shared/schemas/auth'
import { clientIp, enforceRateLimit } from '../../utils/rate-limit'
import { createEmailVerification, createPhoneVerification } from '../../utils/verification'

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === '23505'
}

export default defineEventHandler(async (event) => {
  await enforceRateLimit(event, 'register', clientIp(event), 5, 60 * 60)

  const body = await readBody(event)
  const parsed = customerRegistrationSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Please check your details and try again.',
      data: { issues: parsed.error.issues.map(issue => ({ path: issue.path, message: issue.message })) },
    })
  }

  const input = parsed.data
  const email = input.email.trim().toLowerCase()
  const name = `${input.firstName} ${input.lastName}`.trim()
  const passwordHash = await hashPassword(input.password)

  let inserted: typeof users.$inferSelect | undefined

  try {
    const db = useDb()
    const rows = await db
      .insert(users)
      .values({
        email,
        name,
        role: 'customer',
        passwordHash,
        phone: input.phone.trim(),
        location: input.location?.trim() || null,
        termsAcceptedAt: new Date(),
        marketingOptIn: input.receiveUpdates,
      })
      .returning()

    inserted = rows[0]
  }
  catch (error) {
    if (isUniqueViolation(error)) {
      throw createError({ statusCode: 409, statusMessage: 'An account with that email already exists.' })
    }

    console.error('[auth/register] failed to create customer account', error)
    throw createError({ statusCode: 500, statusMessage: 'We couldn’t create your account. Please try again.' })
  }

  if (!inserted) {
    throw createError({ statusCode: 500, statusMessage: 'We couldn’t create your account. Please try again.' })
  }

  const sessionUser = {
    id: inserted.id,
    email: inserted.email,
    name: inserted.name,
    role: inserted.role,
    avatarUrl: inserted.avatarUrl,
  }

  await replaceUserSession(event, {
    user: sessionUser,
    loggedInAt: new Date().toISOString(),
    loginMethod: 'password',
  })

  let emailVerificationSent = false
  let phoneVerificationSent = false

  // Verification failure doesn't erase a created account; users can resend + complete verification.
  try {
    const result = await createEmailVerification(inserted)
    emailVerificationSent = result.delivered
  }
  catch (error) { console.error('[auth/register] email verification dispatch failed', error) }

  try {
    const result = await createPhoneVerification(inserted)
    phoneVerificationSent = result.delivered
  }
  catch (error) { console.error('[auth/register] phone verification dispatch failed', error) }

  return {
    user: sessionUser,
    verification: {
      emailVerified: inserted.emailVerifiedAt !== null,
      phoneVerified: inserted.phoneVerifiedAt !== null,
      emailVerificationSent,
      phoneVerificationSent,
    },
  }
})
