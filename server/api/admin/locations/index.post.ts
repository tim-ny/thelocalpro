import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { locations } from '../../../db/schema'
const schema = z.object({ name:z.string().trim().min(1).max(160), slug:z.string().trim().min(1).max(180), city:z.string().trim().min(1).max(120), region:z.string().trim().max(120).optional(), countryCode:z.string().trim().length(2).optional().default('GB'), latitude:z.string().trim().min(1), longitude:z.string().trim().min(1), sortOrder:z.coerce.number().int().optional().default(0) })
export default defineEventHandler(async (event) => { await requireAdminSession(event); const body=schema.parse(await readBody(event)); const db=useDb(); const [row]=await db.insert(locations).values(body).returning(); return {ok:true,id:row.id} })
