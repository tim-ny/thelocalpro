import { and, eq } from 'drizzle-orm'
import { useDb } from '../../../db'
import { businessMembers } from '../../../db/schema'
import { requireBusinessSession } from '../../../utils/business-access'

export default defineEventHandler(async (event) => {
  const { active, isOwner } = await requireBusinessSession(event)
  if (!isOwner) throw createError({ statusCode: 403, statusMessage: 'Only the business owner can remove workers.' })
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid member.' })
  if (!active) throw createError({ statusCode: 404, statusMessage: 'Business not found.' })
  const db = useDb()
  await db.delete(businessMembers).where(and(eq(businessMembers.id, id), eq(businessMembers.businessId, active.id)))
  return { ok: true }
})
