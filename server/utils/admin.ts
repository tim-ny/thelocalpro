export async function requireAdminSession(event: unknown) {
  const session = await requireUserSession(event as never)
  if (!session?.user?.id) throw createError({ statusCode: 401, statusMessage: 'Sign in required.' })

  const role = String((session.user as Record<string, unknown>).role || '')
  if (role === 'admin') return session

  const email = String((session.user as Record<string, unknown>).email || '').trim().toLowerCase()
  const admins = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter(Boolean)

  if (email && admins.includes(email)) {
    console.warn('[admin] ADMIN_EMAILS bypass used for admin access', { email })
    return session
  }

  throw createError({ statusCode: 403, statusMessage: 'Admin access required.' })
}
