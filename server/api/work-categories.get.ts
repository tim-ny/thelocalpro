import { and, asc, eq } from 'drizzle-orm'
import { useDb } from '../db'
import { workCategories, workServices } from '../db/schema'

export default defineEventHandler(async () => {
  const db = useDb()
  const categories = await db.select().from(workCategories).where(and(eq(workCategories.isActive, true), eq(workCategories.isDisabled, false))).orderBy(asc(workCategories.name))
  const services = await db.select().from(workServices).where(and(eq(workServices.isActive, true), eq(workServices.isDisabled, false))).orderBy(asc(workServices.name))

  const byCat = new Map<number, typeof services>()
  for (const s of services) {
    const list = byCat.get(s.categoryId) ?? []
    list.push(s)
    byCat.set(s.categoryId, list)
  }

  return {
    categories: categories.map((c) => ({ ...c, services: byCat.get(c.id) ?? [] })),
  }
})
