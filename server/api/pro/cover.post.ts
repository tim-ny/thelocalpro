import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { eq } from 'drizzle-orm'
import { useDb } from '../../db'
import { businesses } from '../../db/schema'
import { requireBusinessSession } from '../../utils/business-access'
import { enforceRateLimit } from '../../utils/rate-limit'

const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp'])

function safeExt(name: string, mimeType: string): string {
  const ext = extname(name).toLowerCase().replace(/[^a-z0-9.]/g, '')
  if (ext) return ext.slice(0, 10)
  if (mimeType === 'image/jpeg') return '.jpg'
  if (mimeType === 'image/png') return '.png'
  if (mimeType === 'image/webp') return '.webp'
  return '.jpg'
}

export default defineEventHandler(async (event) => {
  const { userId, active } = await requireBusinessSession(event, 'manage_business')
  await enforceRateLimit(event, 'pro-cover-upload', String(userId), 20, 60 * 60)

  const form = await readMultipartFormData(event)
  const file = form?.find((part) => part.type && part.data?.length)
  if (!file || !file.data?.length) throw createError({ statusCode: 400, statusMessage: 'No image uploaded.' })
  if (file.data.length > MAX_BYTES) throw createError({ statusCode: 413, statusMessage: 'Cover image must be 5 MB or less.' })
  const mimeType = file.type || 'image/jpeg'
  if (!ALLOWED.has(mimeType)) throw createError({ statusCode: 415, statusMessage: 'Use a JPG, PNG, or WebP image.' })

  const dir = join(process.cwd(), 'public', 'uploads', 'covers')
  await mkdir(dir, { recursive: true })
  const filename = `${randomUUID()}${safeExt(file.filename || 'cover', mimeType)}`
  await writeFile(join(dir, filename), file.data)
  const url = `/uploads/covers/${filename}`

  if (!active) throw createError({ statusCode: 404, statusMessage: 'Business not found.' })
  const db = useDb()
  await db.update(businesses).set({ coverImage: url }).where(eq(businesses.id, active.id))
  return { coverImage: url }
})
