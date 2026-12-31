import { and, desc, eq, ilike, or } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { users } from '../../../db/schema'

const schema = z.object({
  role: z.enum(['customer', 'business', 'admin']).optional(),
  q: z.string().optional().default(''),
  limit: z.coerce.number().int().min(1).max(200).optional().default(100),
})

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const parsed = schema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid query.' })
  const { role, q, limit } = parsed.data
  const db = useDb()
  const conditions = []
  if (role) conditions.push(eq(users.role, role))
  if (q) conditions.push(or(ilike(users.name, `%${q}%`), ilike(users.email, `%${q}%`)))

  const rows = await db.select({
    id: users.id, name: users.name, email: users.email, role: users.role, phone: users.phone, location: users.location,
    isDisabled: users.isDisabled, emailVerifiedAt: users.emailVerifiedAt, kycStatus: users.kycStatus, createdAt: users.createdAt,
  }).from(users).where(conditions.length ? and(...conditions) : undefined).orderBy(desc(users.createdAt)).limit(limit)

  return { users: rows.map(r => ({ ...r, emailVerifiedAt: r.emailVerifiedAt?.toISOString() ?? null, createdAt: r.createdAt.toISOString() })) }
})
