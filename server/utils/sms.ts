export type SmsResult = { delivered: boolean; transport: 'console' | 'twilio' }

export async function sendSms(to: string, body: string): Promise<SmsResult> {
  const provider = process.env.SMS_PROVIDER || (process.env.NODE_ENV === 'production' ? 'twilio' : 'console')

  if (provider === 'console') {
    if (process.env.NODE_ENV !== 'production') {
      console.info('[sms:console]', JSON.stringify({ to, body }, null, 2))
    }
    return { delivered: false, transport: 'console' }
  }

  if (provider !== 'twilio') {
    throw new Error(`Unsupported SMS_PROVIDER: ${provider}`)
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID
  const authToken = process.env.TWILIO_AUTH_TOKEN
  const from = process.env.TWILIO_FROM_NUMBER

  if (!accountSid || !authToken || !from) {
    throw new Error('SMS_PROVIDER=twilio requires TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN + TWILIO_FROM_NUMBER')
  }

  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ To: to, From: from, Body: body }),
  })

  if (!response.ok) {
    const details = await response.text().catch(() => '')
    throw new Error(`Twilio request failed (${response.status}): ${details.slice(0, 500)}`)
  }

  return { delivered: true, transport: 'twilio' }
}
