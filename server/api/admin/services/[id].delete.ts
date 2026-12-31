import { eq } from 'drizzle-orm'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { workServices } from '../../../db/schema'
export default defineEventHandler(async (event) => { await requireAdminSession(event); const id=Number(getRouterParam(event,'id')); const db=useDb(); await db.delete(workServices).where(eq(workServices.id,id)); return {ok:true} })
