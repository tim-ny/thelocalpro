import { asc } from 'drizzle-orm'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { workCategories } from '../../../db/schema'
export default defineEventHandler(async (event) => { await requireAdminSession(event); const db = useDb(); return { categories: await db.select().from(workCategories).orderBy(asc(workCategories.sortOrder), asc(workCategories.name)) } })
