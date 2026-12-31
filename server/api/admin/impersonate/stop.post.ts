import { eq } from 'drizzle-orm'
import { useDb } from '../../../db'
import { users } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const impersonatedBy = Number((session.user as any)?.impersonatedBy || (session as any)?.impersonator?.id)
  if (!impersonatedBy) throw createError({ statusCode: 400, statusMessage: 'Not impersonating.' })

  const db = useDb()
  const [admin] = await db.select().from(users).where(eq(users.id, impersonatedBy)).limit(1)
  if (!admin || admin.role !== 'admin') throw createError({ statusCode: 403, statusMessage: 'Admin account not found.' })

  await replaceUserSession(event, {
    user: {
      id: String(admin.id),
      email: admin.email,
      name: admin.name,
      role: admin.role,
      avatar: admin.avatar,
    },
    loggedInAt: new Date().toISOString(),
    loginMethod: 'password',
  })

  return { ok: true }
})
