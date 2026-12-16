import { and, desc, eq } from 'drizzle-orm'
import { useDb } from '../db'
import { businessMembers, businesses } from '../db/schema'
import { asUserId } from './verification'

export type BusinessPermission = 'manage_business' | 'manage_jobs' | 'message' | 'view_financials'

export async function getAccessibleBusinesses(userId: number) {
  const db = useDb()
  const owned = await db.select().from(businesses).where(eq(businesses.userId, userId)).orderBy(desc(businesses.createdAt))
  const membership = await db.select().from(businessMembers).where(eq(businessMembers.userId, userId)).limit(1)
  if (membership[0]) {
    const m = membership[0]
    const [biz] = await db.select().from(businesses).where(eq(businesses.id, m.businessId)).limit(1)
    if (owned.length) {
      return { businesses: owned, membership: m, isOwner: owned.some(o => o.id === m.businessId) }
    }
    return { businesses: biz ? [biz] : [], membership: m, isOwner: false }
  }
  return { businesses: owned, membership: null, isOwner: owned.length > 0 }
}

export async function getActiveBusinessContext(userId: number, activeBusinessId?: number | null) {
  const { businesses: list, membership, isOwner } = await getAccessibleBusinesses(userId)
  const active = (activeBusinessId ? list.find(b => b.id === activeBusinessId) : null) || list[0] || null
  const isBusinessOwner = !!active && (isOwner || active.userId === userId)
  const canManageBusiness = isBusinessOwner || (!!membership && membership.businessId === active?.id && (membership.memberRole === 'owner' || membership.canManageBusiness))
  const canManageJobs = isBusinessOwner || (!!membership && membership.businessId === active?.id && (membership.memberRole === 'owner' || membership.canManageJobs))
  const canMessage = isBusinessOwner || (!!membership && membership.businessId === active?.id && (membership.memberRole === 'owner' || membership.canMessage))
  const canViewFinancials = isBusinessOwner || (!!membership && membership.businessId === active?.id && (membership.memberRole === 'owner' || membership.canViewFinancials))
  return { list, active, membership, isOwner: isBusinessOwner, canManageBusiness, canManageJobs, canMessage, canViewFinancials }
}

export async function requireBusinessSession(event: any, permission?: BusinessPermission) {
  const session = await requireUserSession(event)
  if (session.user.role !== 'business') throw createError({ statusCode: 403, statusMessage: 'Business account required.' })
  const userId = asUserId(session.user.id)
  const ctx = await getActiveBusinessContext(userId, (session as any).activeBusinessId)
  if (!ctx.active) throw createError({ statusCode: 404, statusMessage: 'Business not found.' })
  if (permission) {
    const allowed = {
      manage_business: ctx.canManageBusiness,
      manage_jobs: ctx.canManageJobs,
      message: ctx.canMessage,
      view_financials: ctx.canViewFinancials,
    }[permission]
    if (!allowed) throw createError({ statusCode: 403, statusMessage: 'You do not have permission to perform this action.' })
  }
  return { session, userId, ...ctx }
}
