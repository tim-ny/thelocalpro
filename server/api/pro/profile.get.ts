import { eq, inArray } from 'drizzle-orm'
import { useDb } from '../../db'
import { locations, spProfiles, users, workCategories, workServices } from '../../db/schema'
import { asUserId } from '../../utils/verification'

function safeJsonNumberArray(value: string | null | undefined): number[] {
  try { const parsed = JSON.parse(value || '[]'); return Array.isArray(parsed) ? parsed.filter((v) => Number.isInteger(v)) : [] } catch { return [] }
}

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'pro') throw createError({ statusCode: 403, statusMessage: 'Pro account required.' })
  const userId = asUserId(session.user.id)
  const db = useDb()

  const [user] = await db.select({ id: users.id, email: users.email, name: users.name, phone: users.phone, avatar: users.avatar, emailVerifiedAt: users.emailVerifiedAt, phoneVerifiedAt: users.phoneVerifiedAt }).from(users).where(eq(users.id, userId)).limit(1)
  if (!user) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  const [profile] = await db.select().from(spProfiles).where(eq(spProfiles.userId, userId)).limit(1)
  if (!profile) {
    return { user: { id: user.id, email: user.email, name: user.name, phone: user.phone, avatar: user.avatar, emailVerified: !!user.emailVerifiedAt, phoneVerified: !!user.phoneVerifiedAt }, profile: null }
  }

  const serviceIds = safeJsonNumberArray(profile.serviceIds)
  const areaIds = safeJsonNumberArray(profile.serviceAreaLocationIds)

  const [category, services, areas] = await Promise.all([
    profile.categoryId ? db.select({ id: workCategories.id, name: workCategories.name }).from(workCategories).where(eq(workCategories.id, profile.categoryId)).limit(1).then(r => r[0] || null) : Promise.resolve(null),
    serviceIds.length ? db.select({ id: workServices.id, name: workServices.name }).from(workServices).where(inArray(workServices.id, serviceIds)) : Promise.resolve([]),
    areaIds.length ? db.select({ id: locations.id, name: locations.name }).from(locations).where(inArray(locations.id, areaIds)) : Promise.resolve([]),
  ])

  return {
    user: {
      id: user.id, email: user.email, name: user.name, phone: user.phone, avatar: user.avatar,
      emailVerified: !!user.emailVerifiedAt, phoneVerified: !!user.phoneVerifiedAt,
    },
    profile: {
      ...profile,
      category,
      services,
      serviceAreas: areas,
      serviceIds,
      serviceAreaLocationIds: areaIds,
      serviceRadiusKm: profile.serviceRadiusKm ?? 5,
      onboardingCompleted: !!profile.onboardingCompletedAt,
    },
  }
})
