import { asc } from 'drizzle-orm'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { workCategories, workServices } from '../../../db/schema'

export default defineEventHandler(async (event) => {
  await requireAdminSession(event)
  const db = useDb()
  const categories = await db.select().from(workCategories).orderBy(asc(workCategories.sortOrder), asc(workCategories.name))
  const services = await db.select().from(workServices).orderBy(asc(workServices.sortOrder), asc(workServices.name))
  return {
    categories: categories.map(c => ({
      ...c,
      services: services.filter(s => s.categoryId === c.id),
    })),
  }
})
