import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { bookings } from '../../db/schema'
import { asUserId } from '../../utils/verification'
import { createNotification } from '../../utils/notifications'
import { enforceRateLimit } from '../../utils/rate-limit'

const schema = z.object({ bookingId: z.coerce.number().int().positive() })

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'booking-cancel', String(userId), 30, 60 * 60)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid booking.' })
  const db = useDb()
  const [booking] = await db.select().from(bookings).where(eq(bookings.id, parsed.data.bookingId)).limit(1)
  if (!booking) throw createError({ statusCode: 404, statusMessage: 'Booking not found.' })
  if (booking.customerId !== userId && booking.proId !== userId) throw createError({ statusCode: 403, statusMessage: 'Access denied.' })
  if (booking.status === 'cancelled') return { ok: true }

  await db.update(bookings).set({ status: 'cancelled', updatedAt: new Date() }).where(eq(bookings.id, booking.id))
  const other = booking.customerId === userId ? booking.proId : booking.customerId
  await createNotification({ userId: other, type: 'booking_cancelled', title: 'Booking cancelled', body: 'A scheduled booking was cancelled.', href: booking.customerId === userId ? '/pro/in-progress' : '/job-history' }).catch(() => null)
  return { ok: true }
})
