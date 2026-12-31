import { eq } from 'drizzle-orm'
import { requireAdminSession } from '../../../../utils/admin'
import { useDb } from '../../../../db'
import { customerReviews, reviews } from '../../../../db/schema'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const type = String(getRouterParam(event, 'type') || '')
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid review.' })
  const db = useDb()

  if (type === 'pro_review') {
    await db.delete(reviews).where(eq(reviews.id, id))
    return { ok: true }
  }
  if (type === 'customer_review') {
    await db.delete(customerReviews).where(eq(customerReviews.id, id))
    return { ok: true }
  }
  throw createError({ statusCode: 400, statusMessage: 'Invalid review type.' })
})
