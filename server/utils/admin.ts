import { getUserSession } from '#auth'

export async function requireAdminSession(event: any) {
  const session = await getUserSession(event)
  if (!session?.user?.id) throw createError({ statusCode: 401, statusMessage: 'Sign in required.' })
  const admins = (process.env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
  const email = String((session.user as any).email || '').toLowerCase()
  if (!admins.includes(email)) throw createError({ statusCode: 403, statusMessage: 'Admin access required.' })
  return session
}
