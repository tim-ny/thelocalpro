import { eq } from 'drizzle-orm'
import { useDb } from '../db'
import { businesses, jobAttachments, jobs, users } from '../db/schema'
import { createJobSchema } from '../../shared/schemas/job'
import { enforceRateLimit } from '../utils/rate-limit'
import { asUserId } from '../utils/verification'
import { matchJobRecordToBusinesses } from '../utils/job-matching'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'customer') throw createError({ statusCode: 403, statusMessage: 'Only customers can post jobs.' })
  const userId = asUserId(session.user.id)

  if (session.user.role !== 'customer') throw createError({ statusCode: 403, statusMessage: 'Customer account required.' })

  await enforceRateLimit(event, 'create-job', String(userId), 30, 60 * 60)

  const parsed = createJobSchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Please check your job details.', data: { issues: parsed.error.issues.map(issue => ({ path: issue.path, message: issue.message })) } })

  const db = useDb()
  const [customer] = await db.select({ emailVerifiedAt: users.emailVerifiedAt, phoneVerifiedAt: users.phoneVerifiedAt }).from(users).where(eq(users.id, userId)).limit(1)
  if (!customer) throw createError({ statusCode: 404, statusMessage: 'Account not found.' })

  let requestedProUserId: number | null = null
  let requestedBusinessId: number | null = null
  if (parsed.data.requestedBusinessId) {
    const [biz] = await db.select({ id: businesses.id, userId: businesses.userId, isDisabled: businesses.isDisabled }).from(businesses).where(eq(businesses.id, parsed.data.requestedBusinessId)).limit(1)
    if (!biz || biz.isDisabled) throw createError({ statusCode: 404, statusMessage: 'Selected pro was not found.' })
    requestedBusinessId = biz.id
    requestedProUserId = biz.userId
  }

  if (!customer.emailVerifiedAt || !customer.phoneVerifiedAt) {
    throw createError({
      statusCode: 428,
      statusMessage: 'Verify email + phone before posting a job.',
      data: { emailVerified: customer.emailVerifiedAt !== null, phoneVerified: customer.phoneVerifiedAt !== null },
    })
  }

  let inserted: typeof jobs.$inferSelect | undefined
  try {
    const attachments = (parsed.data.attachments ?? []).filter((file) =>
      file.url.startsWith('/uploads/jobs/'),
    )

    inserted = await db.transaction(async (tx) => {
      const rows = await tx
        .insert(jobs)
        .values({
          userId,
          title: parsed.data.title,
          category: parsed.data.category?.trim() || null,
          specialization: parsed.data.specialization?.trim() || null,
          description: parsed.data.description,
          location: parsed.data.location,
          budgetMin: parsed.data.budgetMin ?? null,
          budgetMax: parsed.data.budgetMax ?? null,
          preferredTiming: parsed.data.preferredTiming?.trim() || null,
          requestedProUserId,
          requestedBusinessId,
          status: 'active',
        })
        .returning()
      const job = rows[0]
      if (!job) return undefined

      if (attachments.length) {
        await tx.insert(jobAttachments).values(
          attachments.map((file) => ({
            jobId: job.id,
            name: file.name,
            url: file.url,
            mimeType: file.mimeType,
            size: file.size,
          })),
        )
      }

      return job
    })
  }
  catch (error) {
    console.error('[jobs] failed to create job', error)
    throw createError({ statusCode: 500, statusMessage: 'We couldn’t post your job. Please try again.' })
  }

  if (!inserted) throw createError({ statusCode: 500, statusMessage: 'We couldn’t post your job. Please try again.' })

  // Queue matching to eligible SPs so the customer gets an immediate success response.
  void runTask('jobs:match', { payload: { jobId: inserted.id } }).catch(async (error) => {
    console.error('[jobs] failed to queue job matching, running fallback', { jobId: inserted.id, error })
    try {
      await matchJobRecordToBusinesses({
        id: inserted.id,
        userId: inserted.userId,
        category: inserted.category || '',
        specialization: inserted.specialization || null,
        location: inserted.location,
        status: inserted.status,
        requestedBusinessId: inserted.requestedBusinessId ?? null,
        requestedProUserId: inserted.requestedProUserId ?? null,
      })
    } catch (fallbackError) {
      console.error('[jobs] fallback job matching failed', { jobId: inserted.id, error: fallbackError })
    }
  })

  const { recordJobEvent } = await import('../utils/job-events')
  await recordJobEvent({ jobId: inserted.id, actorUserId: userId, type: 'job_posted', toStatus: 'active', note: 'Job posted' })

  return {
    success: true,
    job: {
      ...inserted,
      createdAt: inserted.createdAt.toISOString(),
      updatedAt: inserted.updatedAt.toISOString(),
      attachments: (parsed.data.attachments ?? [])
        .filter((file) => file.url.startsWith('/uploads/jobs/'))
        .map((file) => ({ id: 0, ...file })),
    },
  }
})
