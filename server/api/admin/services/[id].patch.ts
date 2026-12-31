import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { workServices } from '../../../db/schema'
const schema = z.object({ categoryId:z.coerce.number().int().positive().optional(), name:z.string().trim().min(1).max(160).optional(), slug:z.string().trim().min(1).max(160).optional(), description:z.string().trim().max(500).optional().nullable(), isDisabled:z.boolean().optional() })
export default defineEventHandler(async (event) => { await requireAdminSession(event); const id=Number(getRouterParam(event,'id')); const body=schema.parse(await readBody(event)); const db=useDb(); const patch:any = {...body, updatedAt:new Date()}; if (typeof body.isDisabled === 'boolean') patch.isActive = !body.isDisabled; await db.update(workServices).set(patch).where(eq(workServices.id,id)); return {ok:true} })
