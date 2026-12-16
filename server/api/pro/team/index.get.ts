import { eq } from 'drizzle-orm'
import { useDb } from '../../../db'
import { businessMembers, users } from '../../../db/schema'
import { requireBusinessSession } from '../../../utils/business-access'

export default defineEventHandler(async (event) => {
  const { active, isOwner } = await requireBusinessSession(event)
  if (!isOwner) throw createError({ statusCode: 403, statusMessage: 'Only the business owner can manage team members.' })
  if (!active) throw createError({ statusCode: 404, statusMessage: 'Business not found.' })
  const db = useDb()
  const rows = await db.select({
    id: businessMembers.id,
    userId: businessMembers.userId,
    memberRole: businessMembers.memberRole,
    canManageBusiness: businessMembers.canManageBusiness,
    canManageJobs: businessMembers.canManageJobs,
    canMessage: businessMembers.canMessage,
    canViewFinancials: businessMembers.canViewFinancials,
    name: users.name,
    email: users.email,
    phone: users.phone,
  }).from(businessMembers).innerJoin(users, eq(businessMembers.userId, users.id)).where(eq(businessMembers.businessId, active.id))
  return { members: rows }
})
