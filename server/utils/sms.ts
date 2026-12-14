export type SmsResult = { delivered: boolean; transport: 'console' | 'ims' }

interface ImsSmsResponse {
  success?: boolean
  message?: string
}

export async function sendSms(to: string, body: string): Promise<SmsResult> {
  const provider = process.env.SMS_PROVIDER || (process.env.NODE_ENV === 'production' ? 'ims' : 'console')

  if (provider === 'console') {
    if (process.env.NODE_ENV !== 'production') {
      console.info('[sms:console]', JSON.stringify({ to, body }, null, 2))
    }
    return { delivered: false, transport: 'console' }
  }

  if (provider !== 'ims') {
    throw new Error(`Unsupported SMS_PROVIDER: ${provider}`)
  }

  const url = process.env.IMS_SMS_URL || 'https://bulk.ims.co.ke/api/v1//relay/messages'
  const apiKey = process.env.IMS_SMS_API_KEY
  const senderId = process.env.IMS_SENDER_ID || 'TheLocalPro'

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`
    headers['X-API-Key'] = apiKey
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      destination: to,
      message: body,
      reference: `otp-${Date.now()}`,
      name: senderId,
    }),
  })

  const payload = (await response.json().catch(() => null)) as ImsSmsResponse | null
  if (!response.ok || !payload?.success) {
    const detail = payload?.message || `IMS SMS request failed (${response.status})`
    throw new Error(detail)
  }

  return { delivered: true, transport: 'ims' }
}
