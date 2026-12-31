import { asc } from 'drizzle-orm'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { workServices } from '../../../db/schema'
export default defineEventHandler(async (event) => { await requireAdminSession(event); const db = useDb(); return { services: await db.select().from(workServices).orderBy(asc(workServices.categoryId), asc(workServices.sortOrder), asc(workServices.name)) } })
