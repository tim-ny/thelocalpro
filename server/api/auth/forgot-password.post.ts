import { randomBytes } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { useDb } from '../../db'
import { passwordResetTokens, users } from '../../db/schema'
import { forgotPasswordSchema } from '../../../shared/schemas/auth'
import { clientIp, enforceRateLimit } from '../../utils/rate-limit'
import { normalizeEmail, sha256 } from '../../utils/verification'
import { sendMail } from '../../utils/mail'

const RESET_TTL_MS = 60 * 60 * 1000

function siteUrl(): string {
  return (process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)
}

export default defineEventHandler(async (event) => {
  await enforceRateLimit(event, 'forgot-password', clientIp(event), 5, 15 * 60)

  const parsed = forgotPasswordSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 422, statusMessage: 'Enter a valid email address.' })
  }

  const email = normalizeEmail(parsed.data.email)
  const db = useDb()
  const [user] = await db.select({ id: users.id, email: users.email, name: users.name }).from(users).where(eq(users.email, email)).limit(1)

  // Always return success to avoid account enumeration.
  if (!user) return { ok: true }

  const token = randomBytes(32).toString('base64url')
  const tokenHash = sha256(token)
  const expiresAt = new Date(Date.now() + RESET_TTL_MS)
  const resetUrl = `${siteUrl()}/reset-password?token=${encodeURIComponent(token)}`
  const firstName = user.name?.split(' ')[0] || 'there'

  await db.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, user.id))
  await db.insert(passwordResetTokens).values({ userId: user.id, tokenHash, expiresAt })

  const text = `Hi ${firstName},\n\nReset your TheLocalPro password:\n${resetUrl}\n\nThis link expires in 1 hour. If you didn't request this, you can ignore this email.`
  const html = `<p>Hi ${escapeHtml(firstName)},</p><p>Reset your TheLocalPro password:</p><p><a href="${escapeHtml(resetUrl)}">Reset password</a></p><p>This link expires in 1 hour. If you didn't request this, you can ignore this email.</p>`

  await sendMail({ to: user.email, subject: 'Reset your TheLocalPro password', text, html }).catch((error) => {
    console.error('[auth/forgot-password] failed to send reset email', error)
  })

  return { ok: true }
})
