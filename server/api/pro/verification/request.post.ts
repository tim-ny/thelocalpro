import { eq } from 'drizzle-orm'
import { useDb } from '../../../db'
import { businesses } from '../../../db/schema'
import { requireBusinessSession } from '../../../utils/business-access'

export default defineEventHandler(async (event) => {
  const { business } = await requireBusinessSession(event, 'manage_business')
  const db = useDb()
  if (business.verificationStatus === 'verified' || business.verificationStatus === 'pending') {
    return { ok: true, status: business.verificationStatus }
  }
  if (!business.licenseNumber && !business.insuranceProvider) {
    throw createError({ statusCode: 422, statusMessage: 'Add license or insurance details before requesting verification.' })
  }
  await db.update(businesses).set({ verificationStatus: 'pending', verificationNote: null }).where(eq(businesses.id, business.id))
  return { ok: true, status: 'pending' }
})
