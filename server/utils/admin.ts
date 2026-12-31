export async function requireAdminSession(event: unknown) {
  const session = await requireUserSession(event as never)
  if (!session?.user?.id) throw createError({ statusCode: 401, statusMessage: 'Sign in required.' })
  const admins = (process.env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
  const email = String((session.user as Record<string, unknown>).email || '').toLowerCase()
  if (!admins.includes(email)) throw createError({ statusCode: 403, statusMessage: 'Admin access required.' })
  return session
}
