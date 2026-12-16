import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../../db'
import { businessMembers, users } from '../../../db/schema'
import { requireBusinessSession } from '../../../utils/business-access'

const schema = z.object({
  name: z.string().trim().min(2).max(180),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().min(7).max(30),
  password: z.string().min(8).max(128),
  canManageBusiness: z.boolean().default(false),
  canManageJobs: z.boolean().default(true),
  canMessage: z.boolean().default(true),
  canViewFinancials: z.boolean().default(false),
})

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && (error as { code?: string }).code === '23505'
}

export default defineEventHandler(async (event) => {
  const { active, isOwner } = await requireBusinessSession(event)
  if (!isOwner) throw createError({ statusCode: 403, statusMessage: 'Only the business owner can add workers.' })
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: parsed.error.issues[0]?.message || 'Invalid details.' })
  const input = parsed.data
  if (!active) throw createError({ statusCode: 404, statusMessage: 'Business not found.' })
  const db = useDb()
  const password = await hashPassword(input.password)
  try {
    const [user] = await db.insert(users).values({
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      role: 'business',
      password,
      phone: input.phone.trim(),
    }).returning({ id: users.id })
    if (!user) throw createError({ statusCode: 500, statusMessage: 'Could not create worker account.' })
    await db.insert(businessMembers).values({
      businessId: active.id,
      userId: user.id,
      memberRole: 'assistant',
      canManageBusiness: input.canManageBusiness,
      canManageJobs: input.canManageJobs,
      canMessage: input.canMessage,
      canViewFinancials: input.canViewFinancials,
    })
    return { ok: true }
  } catch (error) {
    if (isUniqueViolation(error)) throw createError({ statusCode: 409, statusMessage: 'Email already in use or user already belongs to a business.' })
    throw error
  }
})
