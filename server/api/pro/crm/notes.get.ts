import { and, desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../../db'
import { proClientNotes } from '../../../db/schema'
import { requireBusinessSession } from '../../../utils/business-access'

const schema = z.object({ customerUserId: z.coerce.number().int().positive() })
export default defineEventHandler(async (event) => {
  const { userId } = await requireBusinessSession(event, 'manage_jobs')
  const parsed = schema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid customer.' })
  const db = useDb()
  const rows = await db.select().from(proClientNotes).where(and(eq(proClientNotes.proUserId, userId), eq(proClientNotes.customerUserId, parsed.data.customerUserId))).orderBy(desc(proClientNotes.createdAt)).limit(50)
  return { notes: rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString(), followUpAt: r.followUpAt?.toISOString() ?? null })) }
})
