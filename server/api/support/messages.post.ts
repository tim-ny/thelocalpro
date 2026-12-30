import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { supportTicketMessages, supportTickets } from '../../db/schema'
import { asUserId } from '../../utils/verification'

const schema = z.object({ ticketId: z.coerce.number().int().positive(), body: z.string().trim().min(1).max(4000) })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Message required.' })
  const db = useDb()
  const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, parsed.data.ticketId)).limit(1)
  if (!ticket) throw createError({ statusCode: 404, statusMessage: 'Ticket not found.' })
  const admins = (process.env.ADMIN_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
  const email = String((session.user as any).email || '').toLowerCase()
  const isAdmin = admins.includes(email)
  if (ticket.userId !== userId && !isAdmin) throw createError({ statusCode: 403, statusMessage: 'Access denied.' })

  const [row] = await db.insert(supportTicketMessages).values({
    ticketId: ticket.id,
    senderUserId: userId,
    senderRole: isAdmin && ticket.userId !== userId ? 'admin' : 'user',
    body: parsed.data.body,
  }).returning()
  await db.update(supportTickets).set({ updatedAt: new Date() }).where(eq(supportTickets.id, ticket.id))
  return { message: { ...row, createdAt: row.createdAt.toISOString() } }
})
