import { and, eq, ne } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { jobs, messages, quotes } from '../../db/schema'
import { requireBusinessSession } from '../../utils/business-access'
import { createNotification } from '../../utils/notifications'
import { publishInboxEvent } from '../../utils/inbox-ws'
import { enforceRateLimit } from '../../utils/rate-limit'

const schema = z.object({
  jobId: z.coerce.number().int().positive(),
  amount: z.coerce.number().int().positive().max(100000000),
  note: z.string().trim().max(2000).optional().default(''),
  // When true, SP accepts the job at this amount (deal closed) and work can start.
  accept: z.boolean().optional().default(false),
})

export default defineEventHandler(async (event) => {
  const { userId } = await requireBusinessSession(event, 'manage_jobs')
  await enforceRateLimit(event, 'pro-quote-create', String(userId), 30, 60 * 60)
  const parsed = schema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Invalid quote details.' })

  const db = useDb()
  const [job] = await db.select({ id: jobs.id, status: jobs.status, userId: jobs.userId, title: jobs.title, isDisabled: jobs.isDisabled }).from(jobs).where(eq(jobs.id, parsed.data.jobId)).limit(1)
  if (!job || job.isDisabled || !['active', 'quoted'].includes(job.status)) throw createError({ statusCode: 404, statusMessage: 'Job not available for quoting.' })

  const existing = await db.select({ id: quotes.id }).from(quotes).where(and(eq(quotes.jobId, job.id), eq(quotes.proId, userId))).limit(1)
  if (existing[0]) throw createError({ statusCode: 409, statusMessage: 'You already quoted this job.' })

  const quoteStatus = parsed.data.accept ? 'accepted' : 'pending'
  await db.insert(quotes).values({ jobId: job.id, proId: userId, amount: parsed.data.amount, status: quoteStatus, proposalNote: parsed.data.note || null })

  if (parsed.data.accept) {
    // Deal closed: mark job in progress and decline other pending quotes.
    await db.update(jobs).set({ status: 'in_progress' }).where(and(eq(jobs.id, job.id), ne(jobs.status, 'completed'), ne(jobs.status, 'cancelled')))
    await db.update(quotes).set({ status: 'declined' }).where(and(eq(quotes.jobId, job.id), ne(quotes.proId, userId), eq(quotes.status, 'pending')))
  } else if (job.status === 'active') {
    // Move job to quoted on first quote so customer sees it in Quoted (and it leaves Active).
    await db.update(jobs).set({ status: 'quoted' }).where(and(eq(jobs.id, job.id), eq(jobs.status, 'active')))
  }

  // Create an inbox message so the quote opens as a DM conversation for bargaining.
  const amountLabel = `$${(parsed.data.amount / 100).toFixed(0)}`
  const notePart = parsed.data.note ? `\n\nProposal: ${parsed.data.note}` : ''
  const quoteMessage = parsed.data.accept
    ? `I can take this job for ${amountLabel}. I’ve accepted the listed budget — we can confirm details here.${notePart}`
    : `Hi! I sent a quote for ${amountLabel} for “${job.title}”. Happy to discuss scope, timing, or price here.${notePart}`
  const [insertedMessage] = await db.insert(messages).values({
    jobId: job.id,
    senderId: userId,
    recipientId: job.userId,
    body: quoteMessage,
  }).returning().catch(() => [null] as const)

  if (insertedMessage) {
    publishInboxEvent([job.userId, userId], {
      type: 'inbox.message',
      conversation: { jobId: job.id, proId: userId },
      message: { ...insertedMessage, readAt: insertedMessage.readAt?.toISOString() ?? null, createdAt: insertedMessage.createdAt.toISOString() },
    })
  }

  const { recordJobEvent } = await import('../../utils/job-events')
  await recordJobEvent({
    jobId: job.id,
    actorUserId: userId,
    type: parsed.data.accept ? 'quote_accepted_by_pro' : 'quote_sent',
    fromStatus: job.status,
    toStatus: parsed.data.accept ? 'in_progress' : (job.status === 'active' ? 'quoted' : job.status),
    note: parsed.data.accept ? `Pro accepted budget ($${(parsed.data.amount/100).toFixed(0)})` : `Quote sent ($${(parsed.data.amount/100).toFixed(0)})`,
  })

  await createNotification({
    userId: job.userId,
    type: parsed.data.accept ? 'quote_accepted_by_pro' : 'quote_received',
    title: parsed.data.accept ? 'A pro accepted your budget' : 'New quote received',
    body: parsed.data.accept
      ? `Your job “${job.title}” was accepted and moved to in progress.`
      : `You received a new quote for “${job.title}”. Open the conversation to discuss or bargain.`,
    href: parsed.data.accept ? '/job-history' : '/inbox',
  }).catch(() => null)

  return { ok: true, accepted: parsed.data.accept }
})
