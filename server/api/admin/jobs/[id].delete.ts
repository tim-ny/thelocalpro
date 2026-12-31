import { eq } from 'drizzle-orm'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { jobs } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid job.' })
  const db = useDb()
  await db.delete(jobs).where(eq(jobs.id, id))
  return { ok: true }
})
