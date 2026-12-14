import nodemailer from 'nodemailer'

export interface MailPayload {
  to: string
  subject: string
  text: string
  html?: string
}

export type MailResult = { delivered: boolean; transport: 'console' | 'smtp' }

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null

function getTransporter() {
  if (transporter) return transporter

  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT || 587)
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS

  if (!host || !user || !pass) {
    throw new Error('SMTP requires SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS')
  }

  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  })

  return transporter
}

export async function sendMail(payload: MailPayload): Promise<MailResult> {
  const provider = process.env.MAIL_PROVIDER || (process.env.NODE_ENV === 'production' ? 'smtp' : 'console')

  if (provider === 'console') {
    if (process.env.NODE_ENV !== 'production') {
      console.info('[mail:console]', JSON.stringify(payload, null, 2))
    }
    return { delivered: false, transport: 'console' }
  }

  if (provider !== 'smtp') {
    throw new Error(`Unsupported MAIL_PROVIDER: ${provider}`)
  }

  const from = process.env.MAIL_FROM || process.env.SMTP_USER
  if (!from) throw new Error('SMTP requires MAIL_FROM or SMTP_USER')

  await getTransporter().sendMail({
    from,
    to: payload.to,
    subject: payload.subject,
    text: payload.text,
    html: payload.html,
  })

  return { delivered: true, transport: 'smtp' }
}
