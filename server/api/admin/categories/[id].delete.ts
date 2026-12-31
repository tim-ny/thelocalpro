import { eq } from 'drizzle-orm'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { workCategories } from '../../../db/schema'
export default defineEventHandler(async (event) => { await requireAdminSession(event); const id=Number(getRouterParam(event,'id')); const db=useDb(); await db.delete(workCategories).where(eq(workCategories.id,id)); return {ok:true} })
