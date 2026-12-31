import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { workServices } from '../../../db/schema'
const schema = z.object({ categoryId:z.coerce.number().int().positive().optional(), name:z.string().trim().min(1).max(120).optional(), slug:z.string().trim().min(1).max(140).optional(), sortOrder:z.coerce.number().int().optional(), isDisabled:z.boolean().optional() })
export default defineEventHandler(async (event) => { await requireAdminSession(event); const id=Number(getRouterParam(event,'id')); const body=schema.parse(await readBody(event)); const db=useDb(); await db.update(workServices).set({...body, updatedAt:new Date()}).where(eq(workServices.id,id)); return {ok:true} })
