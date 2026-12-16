<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Accept invite', robots: 'noindex, follow' })

const route = useRoute()
const token = computed(() => String(route.query.token || ''))
const state = reactive({ name: '', password: '', confirmPassword: '' })
const submitting = ref(false)
const notice = ref<{ color: 'success' | 'error'; title: string; description?: string } | null>(null)

function validate(s: typeof state): FormError[] {
  const errors: FormError[] = []
  if (!token.value) errors.push({ name: 'password', message: 'Invite token is missing.' })
  if (!s.password || s.password.length < 8) errors.push({ name: 'password', message: 'Use at least 8 characters.' })
  if (s.confirmPassword !== s.password) errors.push({ name: 'confirmPassword', message: 'Passwords do not match.' })
  return errors
}

async function onSubmit(_e: FormSubmitEvent<typeof state>) {
  submitting.value = true
  notice.value = null
  try {
    await $fetch('/api/auth/accept-invite', { method: 'POST', body: { token: token.value, password: state.password, name: state.name || undefined } })
    await navigateTo('/pro/jobs')
  } catch (e: any) {
    notice.value = { color: 'error', title: 'Could not accept invite', description: e?.data?.statusMessage || e?.message || 'Please try again.' }
  } finally { submitting.value = false }
}
</script>

<template>
  <UContainer class="py-10">
    <div class="mx-auto max-w-md">
      <UCard>
        <div class="mb-6">
          <p class="text-sm font-medium text-primary">Team invite</p>
          <h1 class="mt-2 text-2xl font-semibold text-highlighted">Join your business</h1>
          <p class="mt-2 text-sm text-muted">Set your password to accept the invite.</p>
        </div>
        <UForm :state="state" :validate="validate" class="space-y-4" @submit="onSubmit">
          <UFormField label="Name (optional)" name="name"><UInput v-model="state.name" icon="i-lucide-user" class="w-full" /></UFormField>
          <UFormField label="Password" name="password" required><UInput v-model="state.password" type="password" icon="i-lucide-lock" class="w-full" /></UFormField>
          <UFormField label="Confirm password" name="confirmPassword" required><UInput v-model="state.confirmPassword" type="password" icon="i-lucide-lock" class="w-full" /></UFormField>
          <UAlert v-if="notice" :color="notice.color" variant="subtle" :title="notice.title" :description="notice.description" />
          <UButton type="submit" label="Accept invite" block :loading="submitting" :ui="{ trailingIcon: 'ms-0' }" />
        </UForm>
      </UCard>
    </div>
  </UContainer>
</template>
