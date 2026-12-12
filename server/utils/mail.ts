export interface MailPayload {
  to: string
  subject: string
  text: string
  html?: string
}

export type MailResult = { delivered: boolean; transport: 'console' | 'resend' }

export async function sendMail(payload: MailPayload): Promise<MailResult> {
  const provider = process.env.MAIL_PROVIDER || (process.env.NODE_ENV === 'production' ? 'resend' : 'console')

  if (provider === 'console') {
    if (process.env.NODE_ENV !== 'production') {
      console.info('[mail:console]', JSON.stringify(payload, null, 2))
    }
    return { delivered: false, transport: 'console' }
  }

  if (provider !== 'resend') {
    throw new Error(`Unsupported MAIL_PROVIDER: ${provider}`)
  }

  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.MAIL_FROM

  if (!apiKey || !from) {
    throw new Error('MAIL_PROVIDER=resend requires RESEND_API_KEY + MAIL_FROM')
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    }),
  })

  if (!response.ok) {
    const details = await response.text().catch(() => '')
    // Keep provider responses out of user-facing errors; logs can be scrubbed + retained server-side.
    throw new Error(`Resend request failed (${response.status}): ${details.slice(0, 500)}`)
  }

  return { delivered: true, transport: 'resend' }
}
