import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { users } from '../../../db/schema'

const schema = z.object({ userId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const adminSession = await requireAdminSession(event)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid user.' })

  const db = useDb()
  const [target] = await db.select().from(users).where(eq(users.id, parsed.data.userId)).limit(1)
  if (!target) throw createError({ statusCode: 404, statusMessage: 'User not found.' })
  if (target.role === 'admin') throw createError({ statusCode: 403, statusMessage: 'Cannot impersonate an admin.' })
  if (target.isDisabled) throw createError({ statusCode: 403, statusMessage: 'Cannot impersonate a disabled user.' })

  const adminUser = adminSession.user as Record<string, unknown>

  await replaceUserSession(event, {
    user: {
      id: String(target.id),
      email: target.email,
      name: target.name,
      role: target.role,
      avatar: target.avatar,
      impersonatedBy: String(adminUser.id),
      impersonatedByName: String(adminUser.name || adminUser.email || 'Admin'),
    },
    loggedInAt: new Date().toISOString(),
    loginMethod: 'impersonation',
    impersonator: {
      id: String(adminUser.id),
      email: String(adminUser.email || ''),
      name: String(adminUser.name || ''),
      role: 'admin',
    },
  })

  return { ok: true }
})
