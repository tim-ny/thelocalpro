import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { users } from '../../../db/schema'

const schema = z.object({
  name: z.string().trim().min(1).max(180),
  email: z.string().trim().email().max(255),
  role: z.enum(['customer', 'business', 'admin']),
  phone: z.string().trim().max(50).optional(),
  location: z.string().trim().max(255).optional(),
  password: z.string().min(8).max(128),
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid user data.' })
  const db = useDb()
  const email = parsed.data.email.toLowerCase()
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1)
  if (existing) throw createError({ statusCode: 409, statusMessage: 'Email already exists.' })

  const [row] = await db.insert(users).values({
    name: parsed.data.name,
    email,
    password: await hashPassword(parsed.data.password),
    role: parsed.data.role,
    phone: parsed.data.phone || null,
    location: parsed.data.location || null,
    emailVerifiedAt: new Date(),
  }).returning({ id: users.id })
  return { ok: true, id: row.id }
})
