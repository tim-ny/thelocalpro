<script setup lang="ts">
defineProps<{ emailVerified: boolean; phoneVerified: boolean; phone?: string | null }>()
const emit = defineEmits<{ refreshed: [] }>()

const phoneCode = ref<number[]>([])
const emailCode = ref<number[]>([])
const emailSending = ref(false)
const emailCodeSending = ref(false)
const emailVerifying = ref(false)
const phoneSending = ref(false)
const phoneVerifying = ref(false)
const message = ref<{ title: string; description: string; color: 'success' | 'error' | 'neutral' } | null>(null)

function errorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const e = error as { data?: { statusMessage?: string }; statusMessage?: string; message?: string }
    return e.data?.statusMessage || e.statusMessage || e.message || fallback
  }
  return fallback
}

async function resendEmail() {
  emailSending.value = true
  message.value = null
  try {
    const result = await $fetch<{ dispatched?: boolean; alreadyVerified?: boolean }>('/api/auth/email/resend', { method: 'POST' })
    message.value = result.alreadyVerified
      ? { title: 'Email already verified', description: 'No new verification email is needed.', color: 'success' }
      : result.dispatched
        ? { title: 'Verification email sent', description: 'Check your inbox and spam folder for the newest link.', color: 'success' }
        : { title: 'Verification email prepared', description: 'Email provider is in console mode. Configure SMTP env vars to send real emails.', color: 'neutral' }
  }
  catch (error) { message.value = { title: 'Couldn’t send verification', description: errorMessage(error, 'Please try again later.'), color: 'error' } }
  finally { emailSending.value = false }
}

async function sendPhoneCode() {
  phoneSending.value = true
  message.value = null
  try {
    const result = await $fetch<{ dispatched?: boolean; alreadyVerified?: boolean }>('/api/auth/phone/send-code', { method: 'POST' })
    message.value = result.alreadyVerified
      ? { title: 'Phone already verified', description: 'No new verification code is needed.', color: 'success' }
      : result.dispatched
        ? { title: 'Verification code sent', description: 'Enter the newest 6-digit code. It expires in 10 minutes.', color: 'success' }
        : { title: 'Verification code prepared', description: 'SMS provider is in console mode. Configure IMS SMS env vars to send real codes.', color: 'neutral' }
  }
  catch (error) { message.value = { title: 'Couldn’t send code', description: errorMessage(error, 'Please try again later.'), color: 'error' } }
  finally { phoneSending.value = false }
}

async function verifyPhone() {
  phoneVerifying.value = true
  message.value = null
  try {
    const code = phoneCode.value.join('')
    await $fetch('/api/auth/phone/verify', { method: 'POST', body: { code } })
    message.value = { title: 'Phone verified', description: 'Your phone number is verified.', color: 'success' }
    phoneCode.value = []
    emit('refreshed')
  }
  catch (error) { message.value = { title: 'Couldn’t verify phone', description: errorMessage(error, 'Check the code and try again.'), color: 'error' } }
  finally { phoneVerifying.value = false }
}

async function sendEmailCode() {
  emailCodeSending.value = true
  message.value = null
  try {
    const result = await $fetch<{ dispatched?: boolean; alreadyVerified?: boolean }>('/api/auth/email/send-code', { method: 'POST' })
    message.value = result.alreadyVerified
      ? { title: 'Email already verified', description: 'No new code is needed.', color: 'success' }
      : { title: 'Verification code sent', description: 'Enter the 6-digit code sent to your email.', color: 'success' }
  } catch (error) { message.value = { title: 'Couldn’t send code', description: errorMessage(error, 'Please try again later.'), color: 'error' } }
  finally { emailCodeSending.value = false }
}

async function verifyEmailCode() {
  emailVerifying.value = true
  message.value = null
  try {
    const code = emailCode.value.join('')
    await $fetch('/api/auth/email/verify-code', { method: 'POST', body: { code } })
    message.value = { title: 'Email verified', description: 'Your email address is verified.', color: 'success' }
    emailCode.value = []
    emit('refreshed')
  } catch (error) { message.value = { title: 'Couldn’t verify email', description: errorMessage(error, 'Check the code and try again.'), color: 'error' } }
  finally { emailVerifying.value = false }
}
</script>

<template>
  <UCard v-if="!emailVerified || !phoneVerified" class="mb-5" variant="subtle">
    <div class="space-y-3">
      <div class="rounded-md border border-default bg-default p-4">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div class="flex min-w-0 items-start gap-3">
            <div class="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
              <UIcon name="i-lucide-mail-check" class="size-4" aria-hidden="true" />
            </div>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <p class="font-medium text-highlighted">Email verification</p>
                <UBadge :color="emailVerified ? 'success' : 'warning'" variant="subtle">{{ emailVerified ? 'Verified' : 'Pending' }}</UBadge>
              </div>
              <p class="mt-1 text-sm text-muted">Verify with a magic link or a 6-digit code.</p>
            </div>
          </div>
          <div v-if="!emailVerified" class="flex flex-wrap gap-2">
            <UButton label="Send magic link" size="sm" color="neutral" variant="outline" :loading="emailSending" :disabled="emailSending" @click="resendEmail" />
            <UButton label="Send code" size="sm" :loading="emailCodeSending" :disabled="emailCodeSending" @click="sendEmailCode" />
          </div>
        </div>
        <div v-if="!emailVerified" class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <UPinInput v-model="emailCode" :length="6" otp type="number" />
          <UButton label="Verify code" size="sm" :loading="emailVerifying" :disabled="emailVerifying || emailCode.join('').length !== 6" @click="verifyEmailCode" />
        </div>
      </div>

      <div class="rounded-md border border-default bg-default p-4">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div class="flex min-w-0 items-start gap-3">
            <div class="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
              <UIcon name="i-lucide-phone" class="size-4" aria-hidden="true" />
            </div>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <p class="font-medium text-highlighted">Phone verification</p>
                <UBadge :color="phoneVerified ? 'success' : 'warning'" variant="subtle">{{ phoneVerified ? 'Verified' : 'Pending' }}</UBadge>
              </div>
              <p class="mt-1 text-sm text-muted">{{ phone || 'Add a phone number in your profile first.' }}</p>
            </div>
          </div>
          <UButton v-if="!phoneVerified" label="Send code" size="sm" class="shrink-0" :loading="phoneSending" :disabled="phoneSending || !phone" @click="sendPhoneCode" />
        </div>
        <div v-if="!phoneVerified" class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <UPinInput v-model="phoneCode" :length="6" otp type="number" />
          <UButton label="Verify code" size="sm" :loading="phoneVerifying" :disabled="phoneVerifying || phoneCode.join('').length !== 6" @click="verifyPhone" />
        </div>
      </div>
    </div>

    <UAlert v-if="message" :title="message.title" :description="message.description" :color="message.color" variant="subtle" class="mt-4" />
  </UCard>
</template>
