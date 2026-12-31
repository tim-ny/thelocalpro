import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { jobs } from '../../../db/schema'

const schema = z.object({
  title: z.string().trim().min(1).max(180).optional(),
  status: z.enum(['active','quoted','in_progress','completed','cancelled']).optional(),
  isDisabled: z.boolean().optional(),
  location: z.string().trim().max(255).optional().nullable(),
  category: z.string().trim().max(80).optional().nullable(),
})
export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id) || id <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid job.' })
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid data.' })
  const db = useDb()
  const update: Record<string, unknown> = { updatedAt: new Date() }
  for (const [k,v] of Object.entries(parsed.data)) if (v !== undefined) update[k] = v
  await db.update(jobs).set(update).where(eq(jobs.id, id))
  return { ok: true }
})
