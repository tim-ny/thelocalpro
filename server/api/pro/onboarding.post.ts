import { eq, inArray } from 'drizzle-orm'
import { useDb } from '../../db'
import { locations, spProfiles, workCategories, workServices } from '../../db/schema'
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

  const [category] = await db.select({ id: workCategories.id }).from(workCategories).where(eq(workCategories.id, input.categoryId)).limit(1)
  if (!category) throw createError({ statusCode: 422, statusMessage: 'Selected category was not found.' })

  const [location] = await db.select({ id: locations.id, name: locations.name }).from(locations).where(eq(locations.id, input.locationId)).limit(1)
  if (!location) throw createError({ statusCode: 422, statusMessage: 'Selected location was not found.' })

  const uniqueServiceIds = [...new Set(input.serviceIds)]
  const validServices = uniqueServiceIds.length
    ? await db.select({ id: workServices.id }).from(workServices).where(inArray(workServices.id, uniqueServiceIds))
    : []
  if (validServices.length !== uniqueServiceIds.length) throw createError({ statusCode: 422, statusMessage: 'One or more selected specializations are invalid.' })

  const uniqueAreaIds = [...new Set(input.serviceAreaLocationIds)].slice(0, 15)
  if (uniqueAreaIds.length) {
    const validAreas = await db.select({ id: locations.id }).from(locations).where(inArray(locations.id, uniqueAreaIds))
    if (validAreas.length !== uniqueAreaIds.length) throw createError({ statusCode: 422, statusMessage: 'One or more selected service areas are invalid.' })
  }

  const values = {
    userId,
    businessName: input.businessName.trim(),
    categoryId: input.categoryId,
    description: input.description?.trim() || null,
    locationId: location.id,
    location: location.name,
    serviceAreaLocationIds: JSON.stringify(uniqueAreaIds),
    serviceIds: JSON.stringify(uniqueServiceIds),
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
