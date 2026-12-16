import { createHash } from 'node:crypto'
import { and, eq, gt, isNull } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { businessInvites, businessMembers, users } from '../../db/schema'

const schema = z.object({
  token: z.string().min(10),
  password: z.string().min(8).max(128),
  name: z.string().trim().min(2).max(180).optional(),
})

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && (error as { code?: string }).code === '23505'
}

export default defineEventHandler(async (event) => {
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid invite details.' })
  const { token, password, name } = parsed.data
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const db = useDb()
  const now = new Date()

  const [invite] = await db.select().from(businessInvites).where(and(eq(businessInvites.tokenHash, tokenHash), isNull(businessInvites.acceptedAt), gt(businessInvites.expiresAt, now))).limit(1)
  if (!invite) throw createError({ statusCode: 410, statusMessage: 'Invite is invalid or expired.' })

  const email = invite.email.toLowerCase()
  let userId: number
  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1)
  if (existing) {
    // existing user: must not already belong to a business
    const [membership] = await db.select({ id: businessMembers.id }).from(businessMembers).where(eq(businessMembers.userId, existing.id)).limit(1)
    if (membership) throw createError({ statusCode: 409, statusMessage: 'This account already belongs to a business.' })
    userId = existing.id
    await db.update(users).set({ role: 'business', password: await hashPassword(password), name: name || existing.name }).where(eq(users.id, existing.id))
  } else {
    try {
      const [created] = await db.insert(users).values({
        email,
        name: name || invite.name || email.split('@')[0],
        role: 'business',
        password: await hashPassword(password),
        phone: invite.phone,
      }).returning({ id: users.id })
      if (!created) throw createError({ statusCode: 500, statusMessage: 'Could not create account.' })
      userId = created.id
    } catch (error) {
      if (isUniqueViolation(error)) throw createError({ statusCode: 409, statusMessage: 'Account already exists.' })
      throw error
    }
  }

  await db.insert(businessMembers).values({
    businessId: invite.businessId,
    userId,
    memberRole: invite.memberRole,
    canManageBusiness: invite.canManageBusiness,
    canManageJobs: invite.canManageJobs,
    canMessage: invite.canMessage,
    canViewFinancials: invite.canViewFinancials,
  }).onConflictDoNothing()

  await db.update(businessInvites).set({ acceptedAt: now }).where(eq(businessInvites.id, invite.id))

  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1)
  if (user) {
    await replaceUserSession(event, {
      user: { id: String(user.id), email: user.email, name: user.name, role: user.role, avatar: user.avatar },
      activeBusinessId: invite.businessId,
      loggedInAt: new Date().toISOString(),
      loginMethod: 'invite',
    } as any)
  }

  return { ok: true }
})
