import { and, desc, eq, ilike, or } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { businesses, workCategories } from '../../db/schema'

const schema = z.object({
  q: z.string().trim().max(120).optional().default(''),
  category: z.string().trim().max(80).optional().default(''),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
})

export default defineEventHandler(async (event) => {
  const parsed = schema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid query.' })
  const { q, category, limit } = parsed.data
  const db = useDb()

  const conditions = []
  if (q) conditions.push(or(ilike(businesses.businessName, `%${q}%`), ilike(businesses.location, `%${q}%`), ilike(businesses.description, `%${q}%`)))
  if (category) conditions.push(eq(workCategories.slug, category))

  const rows = await db.select({
    id: businesses.id,
    name: businesses.businessName,
    description: businesses.description,
    location: businesses.location,
    logo: businesses.logo,
    category: workCategories.name,
    categorySlug: workCategories.slug,
  }).from(businesses)
    .leftJoin(workCategories, eq(businesses.categoryId, workCategories.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(businesses.createdAt))
    .limit(limit)

  return { businesses: rows }
})
