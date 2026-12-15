import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../db'
import { users } from '../db/schema'
import { asUserId } from '../utils/verification'

const schema = z.object({
  name: z.string().trim().min(2, 'Name is too short.').max(120),
  location: z.string().trim().max(255).optional().or(z.literal('')),
  phone: z.string().trim().min(7).max(30).optional().or(z.literal('')),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const body = await readBody(event)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 422, statusMessage: parsed.error.issues[0]?.message || 'Invalid profile details.' })
  }

  const db = useDb()
  const [current] = await db.select({ phone: users.phone, phoneVerifiedAt: users.phoneVerifiedAt }).from(users).where(eq(users.id, userId)).limit(1)
  if (!current) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  const nextPhone = parsed.data.phone?.trim() || null
  const phoneChanged = (current.phone || null) !== nextPhone

  const [updated] = await db
    .update(users)
    .set({
      name: parsed.data.name,
      location: parsed.data.location?.trim() || null,
      phone: nextPhone,
      ...(phoneChanged ? { phoneVerifiedAt: null } : {}),
    })
    .where(eq(users.id, userId))
    .returning({ id: users.id, email: users.email, name: users.name, role: users.role, avatar: users.avatar, phone: users.phone, location: users.location, phoneVerifiedAt: users.phoneVerifiedAt })

  if (!updated) throw createError({ statusCode: 404, statusMessage: 'Account not found' })

  await replaceUserSession(event, {
    ...session,
    user: {
      ...session.user,
      name: updated.name,
      avatar: updated.avatar,
    },
  })

  return { profile: updated }
})
