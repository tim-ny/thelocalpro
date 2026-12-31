import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { workCategories } from '../../../db/schema'
const schema = z.object({ name: z.string().trim().min(1).max(120), slug: z.string().trim().min(1).max(120), description: z.string().trim().max(500).optional().nullable() })
export default defineEventHandler(async (event) => { await requireAdminSession(event); const body = schema.parse(await readBody(event)); const db = useDb(); const [row] = await db.insert(workCategories).values(body).returning(); return { ok:true, id: row.id } })
