import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { eq } from 'drizzle-orm'
import { useDb } from '../../db'
import { spProfiles } from '../../db/schema'
import { asUserId } from '../../utils/verification'
import { enforceRateLimit } from '../../utils/rate-limit'

const MAX_BYTES = 2 * 1024 * 1024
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
  const session = await requireUserSession(event)
  if (session.user.role !== 'pro') throw createError({ statusCode: 403, statusMessage: 'Pro account required.' })
  const userId = asUserId(session.user.id)
  await enforceRateLimit(event, 'pro-logo-upload', String(userId), 20, 60 * 60)

  const form = await readMultipartFormData(event)
  const file = form?.find((part) => part.type && part.data?.length)
  if (!file || !file.data?.length) throw createError({ statusCode: 400, statusMessage: 'No image uploaded.' })
  if (file.data.length > MAX_BYTES) throw createError({ statusCode: 413, statusMessage: 'Logo must be 2 MB or less.' })
  const mimeType = file.type || 'image/jpeg'
  if (!ALLOWED.has(mimeType)) throw createError({ statusCode: 415, statusMessage: 'Use a JPG, PNG, or WebP image.' })

  const dir = join(process.cwd(), 'public', 'uploads', 'logos')
  await mkdir(dir, { recursive: true })
  const filename = `${randomUUID()}${safeExt(file.filename || 'logo', mimeType)}`
  await writeFile(join(dir, filename), file.data)
  const url = `/uploads/logos/${filename}`

  const db = useDb()
  await db.update(spProfiles).set({ logo: url }).where(eq(spProfiles.userId, userId))
  return { logo: url }
})
