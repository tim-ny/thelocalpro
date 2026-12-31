import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { enforceRateLimit } from '../utils/rate-limit'

const MAX_FILES = 5
const MAX_TOTAL_BYTES = 5 * 1024 * 1024
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif'])

function safeExt(name: string, mimeType: string): string {
  const byMime: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'image/gif': '.gif',
    'image/heic': '.heic',
    'image/heif': '.heif',
  }
  if (byMime[mimeType]) return byMime[mimeType]

  const ext = extname(name).toLowerCase().replace(/[^a-z0-9.]/g, '')
  const allowedExts = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.heic', '.heif'])
  if (ext && allowedExts.has(ext)) return ext.slice(0, 10)
  return '.img'
}

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'customer') throw createError({ statusCode: 403, statusMessage: 'Customer account required.' })

  await enforceRateLimit(event, 'upload', session.user.id, 60, 60 * 60)

  const form = await readMultipartFormData(event)
  if (!form?.length) throw createError({ statusCode: 400, statusMessage: 'No files uploaded.' })

  const files = form.filter((part) => part.type && part.filename && part.data?.length)
  if (!files.length) throw createError({ statusCode: 400, statusMessage: 'No files uploaded.' })
  if (files.length > MAX_FILES) throw createError({ statusCode: 400, statusMessage: `You can upload up to ${MAX_FILES} images.` })

  const totalBytes = files.reduce((sum, file) => sum + file.data.length, 0)
  if (totalBytes > MAX_TOTAL_BYTES) throw createError({ statusCode: 413, statusMessage: 'Total attachment size must be 5 MB or less.' })

  const dir = join(process.cwd(), 'public', 'uploads', 'jobs')
  await mkdir(dir, { recursive: true })

  const uploaded = []
  for (const file of files) {
    const mimeType = file.type || 'application/octet-stream'
    if (!ALLOWED.has(mimeType)) throw createError({ statusCode: 415, statusMessage: `Only image uploads are supported.` })

    const filename = `${randomUUID()}${safeExt(file.filename || 'upload', mimeType)}`
    await writeFile(join(dir, filename), file.data)

    uploaded.push({
      name: (file.filename || 'attachment').slice(0, 255),
      url: `/uploads/jobs/${filename}`,
      mimeType,
      size: file.data.length,
    })
  }

  return { files: uploaded }
})
