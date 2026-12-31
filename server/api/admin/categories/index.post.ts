import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { workCategories } from '../../../db/schema'
const schema = z.object({ name: z.string().trim().min(1).max(80), slug: z.string().trim().min(1).max(100), sortOrder: z.coerce.number().int().optional().default(0) })
export default defineEventHandler(async (event) => { await requireAdminSession(event); const body = schema.parse(await readBody(event)); const db = useDb(); const [row] = await db.insert(workCategories).values(body).returning(); return { ok:true, id: row.id } })
