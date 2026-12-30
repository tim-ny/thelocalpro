import { asc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { supportTicketMessages, supportTickets } from '../../db/schema'
import { asUserId } from '../../utils/verification'

const schema = z.object({ ticketId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const parsed = schema.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid ticket.' })
  const db = useDb()
  const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, parsed.data.ticketId)).limit(1)
  if (!ticket) throw createError({ statusCode: 404, statusMessage: 'Ticket not found.' })
  const admins = (process.env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
  const email = String((session.user as any).email || '').toLowerCase()
  const isAdmin = admins.includes(email)
  if (ticket.userId !== userId && !isAdmin) throw createError({ statusCode: 403, statusMessage: 'Access denied.' })
  const rows = await db.select().from(supportTicketMessages).where(eq(supportTicketMessages.ticketId, ticket.id)).orderBy(asc(supportTicketMessages.createdAt)).limit(200)
  return { messages: rows.map(m => ({ ...m, createdAt: m.createdAt.toISOString() })) }
})
