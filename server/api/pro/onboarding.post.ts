import { eq } from 'drizzle-orm'
import { useDb } from '../../db'
import { spProfiles } from '../../db/schema'
import { asUserId } from '../../utils/verification'
import { proOnboardingSchema } from '../../../shared/schemas/pro'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'pro') throw createError({ statusCode: 403, statusMessage: 'Pro account required.' })
  const userId = asUserId(session.user.id)

  const parsed = proOnboardingSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 422, statusMessage: parsed.error.issues[0]?.message || 'Please check your details.' })
  }

  const input = parsed.data
  const db = useDb()
  const values = {
    userId,
    businessName: input.businessName.trim(),
    industry: input.industry.trim(),
    description: input.description?.trim() || null,
    location: input.location.trim(),
    serviceArea: input.serviceArea?.trim() || null,
    specializations: JSON.stringify(input.specializations.map((s) => s.trim()).filter(Boolean)),
    yearsInBusiness: input.yearsInBusiness ?? null,
    website: input.website?.trim() || null,
    ownerName: input.ownerName.trim(),
    ownerEmail: input.ownerEmail.trim().toLowerCase(),
    ownerPhone: input.ownerPhone.trim(),
    licenseNumber: input.licenseNumber?.trim() || null,
    insuranceProvider: input.insuranceProvider?.trim() || null,
    onboardingCompletedAt: new Date(),
    plan: 'free' as const,
  }

  const [existing] = await db.select({ id: spProfiles.id }).from(spProfiles).where(eq(spProfiles.userId, userId)).limit(1)
  if (existing) {
    await db.update(spProfiles).set(values).where(eq(spProfiles.userId, userId))
  } else {
    await db.insert(spProfiles).values(values)
  }

  return { ok: true }
})
