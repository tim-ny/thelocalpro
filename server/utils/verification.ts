import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { and, eq, isNull } from 'drizzle-orm'
import { useDb } from '../db'
import { users, verificationCodes } from '../db/schema'
import { sendMail } from './mail'
import { sendSms } from './sms'

export const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000
export const PHONE_VERIFICATION_TTL_MS = 10 * 60 * 1000
export const PHONE_VERIFICATION_MAX_ATTEMPTS = 5

export function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex')
}

function verificationSecret(): string {
  const secret = process.env.NUXT_APP_SECRET
  if (secret) return secret
  if (process.env.NODE_ENV === 'production') throw new Error('NUXT_APP_SECRET is required for verification')
  return 'localpro-development-verification-secret'
}

export function hashVerificationCode(target: string, code: string): string {
  return createHmac('sha256', verificationSecret()).update(`${target}:${code}`, 'utf8').digest('hex')
}

export function safeEqualHex(a: string, b: string): boolean {
  try {
    const aBuffer = Buffer.from(a, 'hex')
    const bBuffer = Buffer.from(b, 'hex')
    if (aBuffer.length === 0 || aBuffer.length !== bBuffer.length) return false
    return timingSafeEqual(aBuffer, bBuffer)
  }
  catch { return false }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

function siteUrl(): string {
  return (process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[char]!)
}

export function asUserId(value: string | number): number {
  const id = typeof value === 'number' ? value : Number(value)
  if (!Number.isInteger(id) || id <= 0) throw createError({ statusCode: 400, statusMessage: 'Invalid account id.' })
  return id
}

export async function createEmailVerification(user: { id: number; email: string; name?: string | null }) {
  const db = useDb()
  const token = randomBytes(32).toString('base64url')
  const codeHash = sha256(token)
  const expiresAt = new Date(Date.now() + EMAIL_VERIFICATION_TTL_MS)
  const verificationUrl = `${siteUrl()}/verify-email?token=${encodeURIComponent(token)}`
  const firstName = user.name?.split(' ')[0] || 'there'

  await db
    .delete(verificationCodes)
    .where(and(eq(verificationCodes.userId, user.id), eq(verificationCodes.channel, 'email'), isNull(verificationCodes.usedAt)))

  await db.insert(verificationCodes).values({
    userId: user.id,
    channel: 'email',
    target: normalizeEmail(user.email),
    codeHash,
    expiresAt,
  })

  const text = `Hi ${firstName},\n\nVerify your email for TheLocalPro:\n${verificationUrl}\n\nThis link expires in 24 hours. If you didn't create an account, ignore this email.`
  const html = `<p>Hi ${escapeHtml(firstName)},</p><p>Verify your email for TheLocalPro:</p><p><a href="${escapeHtml(verificationUrl)}">Verify email</a></p><p>This link expires in 24 hours. If you didn't create an account, ignore this email.</p>`

  const result = await sendMail({ to: user.email, subject: 'Verify your TheLocalPro email', text, html })
  return { ...result, expiresAt }
}

export async function createPhoneVerification(user: { id: number; phone?: string | null; name?: string | null }) {
  if (!user.phone?.trim()) throw new Error('Phone number is required for phone verification')

  const db = useDb()
  const phone = user.phone.trim()
  const code = randomInt(0, 1_000_000).toString().padStart(6, '0')
  const codeHash = hashVerificationCode(phone, code)
  const expiresAt = new Date(Date.now() + PHONE_VERIFICATION_TTL_MS)

  await db
    .delete(verificationCodes)
    .where(and(eq(verificationCodes.userId, user.id), eq(verificationCodes.channel, 'phone'), isNull(verificationCodes.usedAt)))

  await db.insert(verificationCodes).values({
    userId: user.id,
    channel: 'phone',
    target: phone,
    codeHash,
    attempts: 0,
    expiresAt,
  })

  const result = await sendSms(phone, `TheLocalPro verification code: ${code}. Expires in 10 minutes.`)
  return { ...result, expiresAt }
}

export async function createEmailCodeVerification(user: { id: number; email: string; name?: string | null }) {
  const db = useDb()
  const email = normalizeEmail(user.email)
  const code = randomInt(0, 1_000_000).toString().padStart(6, '0')
  const codeHash = hashVerificationCode(email, code)
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000)
  const firstName = user.name?.split(' ')[0] || 'there'

  await db
    .delete(verificationCodes)
    .where(and(eq(verificationCodes.userId, user.id), eq(verificationCodes.channel, 'email'), isNull(verificationCodes.usedAt)))

  await db.insert(verificationCodes).values({
    userId: user.id,
    channel: 'email',
    target: email,
    codeHash,
    attempts: 0,
    expiresAt,
  })

  const text = `Hi ${firstName},\n\nYour TheLocalPro email verification code is: ${code}\n\nThis code expires in 10 minutes.`
  const html = `<p>Hi ${escapeHtml(firstName)},</p><p>Your TheLocalPro email verification code is:</p><p style="font-size:24px;font-weight:700;letter-spacing:4px">${escapeHtml(code)}</p><p>This code expires in 10 minutes.</p>`
  const result = await sendMail({ to: user.email, subject: 'Your TheLocalPro verification code', text, html })
  return { ...result, expiresAt }
}

export async function findUserById(id: string | number) {
  const db = useDb()
  const userId = asUserId(id)
  const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1)
  return rows[0]
}
