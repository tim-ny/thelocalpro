import { and, eq, inArray } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '../../db'
import { locations, businesses, businessMembers, workCategories, workServices } from '../../db/schema'
import { asUserId } from '../../utils/verification'
import { requireBusinessSession } from '../../utils/business-access'
import { proOnboardingSchema } from '../../../shared/schemas/pro'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'business') throw createError({ statusCode: 403, statusMessage: 'Business account required.' })
  const userId = asUserId(session.user.id)

  const body = await readBody(event)
  const parsed = proOnboardingSchema.extend({ businessId: z.coerce.number().int().positive().optional() }).safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 422, statusMessage: parsed.error.issues[0]?.message || 'Please check your details.' })
  }

  const input = parsed.data
  // RBAC: creating first business is allowed for owner account; updating requires manage_business
  const db = useDb()
  const existingOwned = await db.select({ id: businesses.id, userId: businesses.userId }).from(businesses).where(eq(businesses.userId, userId))
  if (input.businessId) {
    const target = existingOwned.find(b => b.id === input.businessId)
    if (!target) {
      // could be member - require permission
      await requireBusinessSession(event, 'manage_business')
    }
  } else if (existingOwned.length > 0) {
    // updating active/first owned business
    await requireBusinessSession(event, 'manage_business')
  }

  const [category] = await db.select({ id: workCategories.id }).from(workCategories).where(eq(workCategories.id, input.categoryId)).limit(1)
  if (!category) throw createError({ statusCode: 422, statusMessage: 'Selected category was not found.' })

  const [location] = await db.select({ id: locations.id, name: locations.name }).from(locations).where(eq(locations.id, input.locationId)).limit(1)
  if (!location) throw createError({ statusCode: 422, statusMessage: 'Selected location was not found.' })

  const uniqueServiceIds = [...new Set(input.serviceIds)]
  const validServices = uniqueServiceIds.length
    ? await db.select({ id: workServices.id }).from(workServices).where(inArray(workServices.id, uniqueServiceIds))
    : []
  if (validServices.length !== uniqueServiceIds.length) throw createError({ statusCode: 422, statusMessage: 'One or more selected specializations are invalid.' })

  const values = {
    userId,
    businessName: input.businessName.trim(),
    categoryId: input.categoryId,
    description: input.description?.trim() || null,
    locationId: location.id,
    location: location.name,
    serviceRadiusKm: input.serviceRadiusKm ?? 5,
    serviceIds: JSON.stringify(uniqueServiceIds),
    website: input.website?.trim() || null,
    businessEmail: input.businessEmail?.trim().toLowerCase() || null,
    ownerName: input.ownerName.trim(),
    ownerEmail: input.ownerEmail.trim().toLowerCase(),
    ownerPhone: input.ownerPhone.trim(),
    onboardingCompletedAt: new Date(),
    plan: 'free' as const,
  }

  let businessId = input.businessId
  if (businessId) {
    const [owned] = await db.select({ id: businesses.id }).from(businesses).where(and(eq(businesses.id, businessId), eq(businesses.userId, userId))).limit(1)
    if (!owned) throw createError({ statusCode: 404, statusMessage: 'Business not found.' })
    await db.update(businesses).set(values).where(eq(businesses.id, owned.id))
  } else {
    const existing = await db.select({ id: businesses.id }).from(businesses).where(eq(businesses.userId, userId)).orderBy(businesses.id)
    if (existing.length === 0) {
      const [created] = await db.insert(businesses).values(values).returning({ id: businesses.id })
      businessId = created?.id
      if (businessId) {
        await db.insert(businessMembers).values({ businessId, userId, memberRole: 'owner', canManageBusiness: true, canManageJobs: true, canMessage: true, canViewFinancials: true }).onConflictDoNothing()
      }
    } else {
      // default: update first/active business for backward compat
      const activeId = (session as any).activeBusinessId
      const target = existing.find(b => b.id === activeId) || existing[0]
      await db.update(businesses).set(values).where(eq(businesses.id, target!.id))
      businessId = target!.id
    }
  }

  await replaceUserSession(event, { ...session, activeBusinessId: businessId } as any)
  return { ok: true, businessId }
})
