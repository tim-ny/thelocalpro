import { randomBytes, createHash } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../../db'
import { businessInvites, businessMembers, users } from '../../../db/schema'
import { requireBusinessSession } from '../../../utils/business-access'
import { sendMail } from '../../../utils/mail'

const schema = z.object({
  name: z.string().trim().min(2).max(180),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().min(7).max(30),
  canManageBusiness: z.boolean().default(false),
  canManageJobs: z.boolean().default(true),
  canMessage: z.boolean().default(true),
  canViewFinancials: z.boolean().default(false),
})

export default defineEventHandler(async (event) => {
  const { active, isOwner } = await requireBusinessSession(event)
  if (!isOwner) throw createError({ statusCode: 403, statusMessage: 'Only the business owner can add workers.' })
  if (!active) throw createError({ statusCode: 404, statusMessage: 'Business not found.' })
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: parsed.error.issues[0]?.message || 'Invalid details.' })
  const input = parsed.data
  const db = useDb()
  const email = input.email.trim().toLowerCase()

  // If user already exists, ensure not already a member elsewhere
  const [existingUser] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1)
  if (existingUser) {
    const [membership] = await db.select({ id: businessMembers.id }).from(businessMembers).where(eq(businessMembers.userId, existingUser.id)).limit(1)
    if (membership) throw createError({ statusCode: 409, statusMessage: 'This user already belongs to a business.' })
  }

  const token = randomBytes(32).toString('base64url')
  const tokenHash = createHash('sha256').update(token).digest('hex')
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

  await db.insert(businessInvites).values({
    businessId: active.id,
    email,
    name: input.name.trim(),
    phone: input.phone.trim(),
    tokenHash,
    memberRole: 'assistant',
    canManageBusiness: input.canManageBusiness,
    canManageJobs: input.canManageJobs,
    canMessage: input.canMessage,
    canViewFinancials: input.canViewFinancials,
    expiresAt,
  })

  const siteUrl = (process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
  const inviteUrl = `${siteUrl}/accept-invite?token=${encodeURIComponent(token)}`
  await sendMail({
    to: email,
    subject: `You're invited to join ${active.businessName} on TheLocalPro`,
    text: `You've been invited to join ${active.businessName} on TheLocalPro.\n\nAccept invite: ${inviteUrl}\n\nThis link expires in 7 days.`,
    html: `<p>You've been invited to join <strong>${active.businessName}</strong> on TheLocalPro.</p><p><a href="${inviteUrl}">Accept invite</a></p><p>This link expires in 7 days.</p>`,
  }).catch((e) => console.error('[team invite] email failed', e))

  return { ok: true, invited: true }
})
