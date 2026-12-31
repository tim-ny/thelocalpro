import { asc } from 'drizzle-orm'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { locations } from '../../../db/schema'
export default defineEventHandler(async (event) => { await requireAdminSession(event); const db = useDb(); return { locations: await db.select().from(locations).orderBy(asc(locations.sortOrder), asc(locations.name)) } })
