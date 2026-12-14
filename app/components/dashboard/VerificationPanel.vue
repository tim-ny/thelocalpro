<script setup lang="ts">
defineProps<{ emailVerified: boolean; phoneVerified: boolean; phone?: string | null }>()
const emit = defineEmits<{ refreshed: [] }>()

const phoneCode = ref('')
const emailSending = ref(false)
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
  try { await $fetch('/api/auth/phone/verify', { method: 'POST', body: { code: phoneCode.value.trim() } }); message.value = { title: 'Phone verified', description: 'Your phone number is verified.', color: 'success' }; phoneCode.value=''; emit('refreshed') }
  catch (error) { message.value = { title: 'Couldn’t verify phone', description: errorMessage(error, 'Check the code and try again.'), color: 'error' } }
  finally { phoneVerifying.value = false }
}
</script>

<template>
  <UCard v-if="!emailVerified || !phoneVerified" class="mb-5" variant="subtle">
    <div class="flex items-start gap-3"><UIcon name="i-lucide-shield-alert" class="mt-0.5 size-5 shrink-0 text-primary" /><div class="min-w-0 flex-1"><h2 class="font-semibold text-highlighted">Verify your contact details</h2><p class="mt-1 text-sm text-muted">Verification protects your account and job communications. Required verification must be completed before sensitive account actions.</p></div></div>

    <div class="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
      <div class="rounded-md border border-default p-4"><div class="flex items-center gap-2"><UIcon name="i-lucide-mail-check" class="size-4 text-primary" /><p class="font-medium">Email</p><UBadge :color="emailVerified ? 'success' : 'warning'" variant="subtle">{{ emailVerified ? 'Verified' : 'Pending' }}</UBadge></div><p class="mt-2 text-sm text-muted">Verify your email address and secure account recovery.</p><UButton v-if="!emailVerified" label="Send verification email" size="sm" class="mt-3" :loading="emailSending" :disabled="emailSending" @click="resendEmail" /></div>

      <div class="rounded-md border border-default p-4"><div class="flex items-center gap-2"><UIcon name="i-lucide-phone" class="size-4 text-primary" /><p class="font-medium">Phone</p><UBadge :color="phoneVerified ? 'success' : 'warning'" variant="subtle">{{ phoneVerified ? 'Verified' : 'Pending' }}</UBadge></div><p class="mt-2 text-sm text-muted">{{ phone || 'Add a phone number' }}</p><UButton v-if="!phoneVerified" label="Send code" size="sm" class="mt-3" :loading="phoneSending" :disabled="phoneSending || !phone" @click="sendPhoneCode" /><div v-if="!phoneVerified" class="mt-3 flex gap-2"><UInput v-model="phoneCode" name="phoneCode" placeholder="6-digit code" autocomplete="one-time-code" inputmode="numeric" maxlength="6" /><UButton label="Verify" size="sm" :loading="phoneVerifying" :disabled="phoneVerifying || phoneCode.trim().length !== 6" @click="verifyPhone" /></div></div>
    </div>

    <UAlert v-if="message" :title="message.title" :description="message.description" :color="message.color" variant="subtle" class="mt-4" />
  </UCard>
</template>
