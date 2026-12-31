import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { users } from '../../../db/schema'

const schema = z.object({
  name: z.string().trim().min(1).max(180).optional(),
  phone: z.string().trim().max(50).optional().nullable(),
  location: z.string().trim().max(255).optional().nullable(),
  isDisabled: z.boolean().optional(),
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid user.' })
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid data.' })
  const db = useDb()
  const [existing] = await db.select({ id: users.id, role: users.role }).from(users).where(eq(users.id, id)).limit(1)
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'User not found.' })
  if (existing.role === 'admin' && parsed.data.isDisabled === true) throw createError({ statusCode: 403, statusMessage: 'Cannot disable admin.' })

  const update: Record<string, unknown> = { updatedAt: new Date() }
  if (parsed.data.name !== undefined) update.name = parsed.data.name
  if (parsed.data.phone !== undefined) update.phone = parsed.data.phone || null
  if (parsed.data.location !== undefined) update.location = parsed.data.location || null
  if (parsed.data.isDisabled !== undefined) update.isDisabled = parsed.data.isDisabled

  await db.update(users).set(update).where(eq(users.id, id))
  return { ok: true }
})
