<script setup lang="ts">
definePageMeta({ layout: 'auth' })

useSeoMeta({ title: 'Verify email', robots: 'noindex, follow' })

const route = useRoute()
const token = ref(String(route.query.token || ''))
const state = reactive({ token })
const submitting = ref(false)
const status = ref<{ title: string; description: string; color: 'success' | 'error' | 'neutral' } | null>(null)
const { fetch: refreshSession } = useUserSession()

async function verify(value?: string) {
  const verificationToken = (value ?? token.value).trim()
  if (!verificationToken) {
    status.value = { title: 'Verification link incomplete', description: 'Open the full link from your email or paste the token.', color: 'error' }
    return
  }

  submitting.value = true
  status.value = null

  try {
    await $fetch('/api/auth/verify-email', { method: 'POST', body: { token: verificationToken } })
    await refreshSession()
    status.value = { title: 'Email verified', description: 'Your email address is verified. Return to your dashboard.', color: 'success' }
  }
  catch (error) {
    status.value = { title: 'Verification failed', description: fetchErrorMessage(error, 'Verification link is invalid or expired. Request a new email.'), color: 'error' }
  }
  finally { submitting.value = false }
}

function fetchErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const e = error as { statusMessage?: string; data?: { statusMessage?: string }; message?: string }
    return e.data?.statusMessage || e.statusMessage || e.message || fallback
  }
  return fallback
}

onMounted(() => { if (token.value) verify(token.value) })
</script>

<template>
  <AuthShell title="Verify your email" description="Confirm your email address to secure your customer account and receive verification and job notifications.">
    <UForm class="space-y-4" :state="state" @submit="() => verify()">
      <UFormField name="token" label="Verification token" help="We opened your verification link automatically when possible.">
        <UInput v-model="token" name="token" autocomplete="off" placeholder="Paste verification token" class="w-full" />
      </UFormField>
      <UButton type="submit" block label="Verify email" :loading="submitting" :disabled="submitting" :ui="{ trailingIcon: 'ms-0' }" />
    </UForm>

    <UAlert v-if="status" :title="status.title" :description="status.description" :color="status.color" variant="subtle" class="mt-5" />

    <template #footer>
      <UButton v-if="status?.color === 'success'" to="/active-jobs" label="Open dashboard" />
      <UButton v-else to="/active-jobs" label="Back to dashboard" variant="ghost" />
    </template>
  </AuthShell>
</template>
