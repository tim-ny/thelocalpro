import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { requireAdminSession } from '../../../utils/admin'
import { useDb } from '../../../db'
import { locations } from '../../../db/schema'
const schema = z.object({ name:z.string().optional(), slug:z.string().optional(), city:z.string().optional(), region:z.string().nullable().optional(), countryCode:z.string().optional(), latitude:z.string().optional(), longitude:z.string().optional(), sortOrder:z.coerce.number().int().optional(), isDisabled:z.boolean().optional() })
export default defineEventHandler(async (event) => { await requireAdminSession(event); const id=Number(getRouterParam(event,'id')); const body=schema.parse(await readBody(event)); const db=useDb(); await db.update(locations).set({...body, updatedAt:new Date()}).where(eq(locations.id,id)); return {ok:true} })
