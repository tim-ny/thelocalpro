import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { bookings } from '../../db/schema'
import { asUserId } from '../../utils/verification'
import { createNotification } from '../../utils/notifications'
import { enforceRateLimit } from '../../utils/rate-limit'

const schema = z.object({ bookingId: z.coerce.number().int().positive(), action: z.enum(['confirm', 'cancel']) })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'customer') throw createError({ statusCode: 403, statusMessage: 'Customer account required.' })
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'booking-respond', String(userId), 30, 60 * 60)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid request.' })
  const db = useDb()
  const [booking] = await db.select().from(bookings).where(eq(bookings.id, parsed.data.bookingId)).limit(1)
  if (!booking || booking.customerId !== userId) throw createError({ statusCode: 404, statusMessage: 'Booking not found.' })
  if (booking.status !== 'proposed') throw createError({ statusCode: 409, statusMessage: 'Booking already handled.' })
  const status = parsed.data.action === 'confirm' ? 'confirmed' : 'cancelled'
  await db.update(bookings).set({ status, updatedAt: new Date() }).where(and(eq(bookings.id, booking.id), eq(bookings.status, 'proposed')))
  await createNotification({ userId: booking.proId, type: 'booking_updated', title: status === 'confirmed' ? 'Booking confirmed' : 'Booking declined', body: `Your proposed schedule was ${status}.`, href: '/pro/in-progress' }).catch(() => null)
  return { ok: true }
})
