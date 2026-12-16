import { and, desc, eq, inArray } from 'drizzle-orm'
import { useDb } from '../../db'
import { businesses, users, workCategories, workServices } from '../../db/schema'
import { asUserId } from '../../utils/verification'
import { getActiveBusinessContext } from '../../utils/business-access'

function safeJsonNumberArray(value: string | null | undefined): number[] {
  try { const parsed = JSON.parse(value || '[]'); return Array.isArray(parsed) ? parsed.filter((v) => Number.isInteger(v)) : [] } catch { return [] }
}

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'business') throw createError({ statusCode: 403, statusMessage: 'Business account required.' })
  const userId = asUserId(session.user.id)
  const db = useDb()

  const [user] = await db.select({ id: users.id, email: users.email, name: users.name, phone: users.phone, avatar: users.avatar, emailVerifiedAt: users.emailVerifiedAt, phoneVerifiedAt: users.phoneVerifiedAt }).from(users).where(eq(users.id, userId)).limit(1)
  if (!user) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  const ctx = await getActiveBusinessContext(userId, (session as any).activeBusinessId)
  const rows = ctx.list
  const active = ctx.active

  async function hydrate(profile: typeof rows[number] | null) {
    if (!profile) return null
    const serviceIds = safeJsonNumberArray(profile.serviceIds)
    const [category, services] = await Promise.all([
      profile.categoryId ? db.select({ id: workCategories.id, name: workCategories.name }).from(workCategories).where(eq(workCategories.id, profile.categoryId)).limit(1).then(r => r[0] || null) : Promise.resolve(null),
      serviceIds.length ? db.select({ id: workServices.id, name: workServices.name }).from(workServices).where(inArray(workServices.id, serviceIds)) : Promise.resolve([]),
    ])
    return { ...profile, category, services, serviceIds, serviceRadiusKm: profile.serviceRadiusKm ?? 5, onboardingCompleted: !!profile.onboardingCompletedAt }
  }

  const profile = await hydrate(active)

  // keep session activeBusinessId in sync
  if (active && (session as any).activeBusinessId !== active.id) {
    await replaceUserSession(event, { ...session, activeBusinessId: active.id } as any)
  }

  return {
    user: { id: user.id, email: user.email, name: user.name, phone: user.phone, avatar: user.avatar, emailVerified: !!user.emailVerifiedAt, phoneVerified: !!user.phoneVerifiedAt },
    profile,
    businesses: rows.map(b => ({ id: b.id, businessName: b.businessName, logo: b.logo, location: b.location, onboardingCompleted: !!b.onboardingCompletedAt })),
    activeBusinessId: active?.id ?? null,
    permissions: { isOwner: ctx.isOwner, canManageBusiness: ctx.canManageBusiness, canManageJobs: ctx.canManageJobs, canMessage: ctx.canMessage, canViewFinancials: ctx.canViewFinancials },
  }
})
