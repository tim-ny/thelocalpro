import { and, desc, eq } from 'drizzle-orm'
import { useDb } from '../db'
import { businessMembers, businesses } from '../db/schema'

export async function getAccessibleBusinesses(userId: number) {
  const db = useDb()
  // Owned businesses
  const owned = await db.select().from(businesses).where(eq(businesses.userId, userId)).orderBy(desc(businesses.createdAt))
  // Assistant membership (one business)
  const membership = await db.select().from(businessMembers).where(eq(businessMembers.userId, userId)).limit(1)
  if (membership[0]) {
    const [biz] = await db.select().from(businesses).where(eq(businesses.id, membership[0].businessId)).limit(1)
    const m = membership[0]
    if (biz && !owned.find(o => o.id === biz.id)) {
      return { businesses: [biz], membership: m, isOwner: false }
    }
    return { businesses: owned.length ? owned : (biz ? [biz] : []), membership: m, isOwner: owned.some(o => o.id === m.businessId) }
  }
  return { businesses: owned, membership: null, isOwner: true }
}

export async function getActiveBusinessForUser(userId: number, activeBusinessId?: number | null) {
  const { businesses: list, membership, isOwner } = await getAccessibleBusinesses(userId)
  const active = (activeBusinessId ? list.find(b => b.id === activeBusinessId) : null) || list[0] || null
  const canManageBusiness = !membership || membership.memberRole === 'owner' || membership.canManageBusiness
  const canManageJobs = !membership || membership.memberRole === 'owner' || membership.canManageJobs
  const canMessage = !membership || membership.memberRole === 'owner' || membership.canMessage
  return { list, active, membership, isOwner, canManageBusiness, canManageJobs, canMessage }
}
