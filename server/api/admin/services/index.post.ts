import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { workServices } from '../../../db/schema'
const schema = z.object({ categoryId:z.coerce.number().int().positive(), name:z.string().trim().min(1).max(160), slug:z.string().trim().min(1).max(160), description:z.string().trim().max(500).optional().nullable() })
export default defineEventHandler(async (event) => { await requireAdminSession(event); const body=schema.parse(await readBody(event)); const db=useDb(); const [row]=await db.insert(workServices).values(body).returning(); return {ok:true,id:row.id} })
