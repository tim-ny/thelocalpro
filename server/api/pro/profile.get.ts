import { eq } from 'drizzle-orm'
import { useDb } from '../../db'
import { spProfiles, users } from '../../db/schema'
import { asUserId } from '../../utils/verification'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'pro') throw createError({ statusCode: 403, statusMessage: 'Pro account required.' })
  const userId = asUserId(session.user.id)
  const db = useDb()

  const [user] = await db.select({ id: users.id, email: users.email, name: users.name, phone: users.phone, avatar: users.avatar, emailVerifiedAt: users.emailVerifiedAt, phoneVerifiedAt: users.phoneVerifiedAt }).from(users).where(eq(users.id, userId)).limit(1)
  if (!user) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  const [profile] = await db.select().from(spProfiles).where(eq(spProfiles.userId, userId)).limit(1)

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      avatar: user.avatar,
      emailVerified: !!user.emailVerifiedAt,
      phoneVerified: !!user.phoneVerifiedAt,
    },
    profile: profile ? {
      ...profile,
      specializations: safeJsonArray(profile.specializations),
      onboardingCompleted: !!profile.onboardingCompletedAt,
    } : null,
  }
})

function safeJsonArray(value: string): string[] {
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed.filter((v) => typeof v === 'string') : [] } catch { return [] }
}
