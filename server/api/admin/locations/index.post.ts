import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { locations } from '../../../db/schema'
const schema = z.object({ name:z.string().trim().min(1).max(255), town:z.string().trim().min(1).max(120), country:z.string().trim().min(1).max(10).default('GB'), region:z.string().trim().max(120).optional().nullable(), latitude:z.string().trim().min(1), longitude:z.string().trim().min(1), postcode:z.string().trim().max(20).optional().nullable() })
export default defineEventHandler(async (event) => { await requireAdminSession(event); const body=schema.parse(await readBody(event)); const db=useDb(); const [row]=await db.insert(locations).values(body).returning(); return {ok:true,id:row.id} })
