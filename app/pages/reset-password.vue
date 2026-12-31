<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })

useSeoMeta({
  title: 'Reset password',
  description: 'Set a new password for your TheLocalPro account.',
  robots: 'noindex, follow',
})

const route = useRoute()
const token = computed(() => typeof route.query.token === 'string' ? route.query.token : '')
const submitting = ref(false)
const done = ref(false)
const notice = ref<{ title: string; description: string; color: 'neutral' | 'error' | 'success' } | null>(null)
const state = reactive({ password: '', confirmPassword: '' })

function validate(formState: Partial<typeof state>): FormError[] {
  const errors: FormError[] = []
  if (!token.value) errors.push({ name: 'password', message: 'Reset link is missing or invalid.' })
  if (!formState.password || formState.password.length < 8) errors.push({ name: 'password', message: 'Password must be at least 8 characters.' })
  if (!formState.confirmPassword) errors.push({ name: 'confirmPassword', message: 'Confirm your password.' })
  else if (formState.confirmPassword !== formState.password) errors.push({ name: 'confirmPassword', message: 'Passwords don’t match.' })
  return errors
}

async function onSubmit(event: FormSubmitEvent<typeof state>) {
  submitting.value = true
  notice.value = null
  try {
    await $fetch('/api/auth/reset-password', {
      method: 'POST',
      body: {
        token: token.value,
        password: event.data.password,
        confirmPassword: event.data.confirmPassword,
      },
    })
    done.value = true
    notice.value = {
      title: 'Password updated',
      description: 'Your password has been reset. You can now log in.',
      color: 'success',
    }
  } catch (error: any) {
    notice.value = {
      title: 'Could not reset password',
      description: error?.data?.statusMessage || error?.statusMessage || 'This reset link may be invalid or expired.',
      color: 'error',
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UContainer class="py-8 sm:py-12 lg:py-16">
    <div class="mx-auto max-w-xl rounded-2xl border border-default bg-default p-6 shadow-sm sm:p-10">
      <NuxtLink to="/login" class="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-highlighted">
        <UIcon name="i-lucide-arrow-left" class="size-4" aria-hidden="true" />
        Back to login
      </NuxtLink>

      <div class="mt-8">
        <p class="text-sm font-medium text-primary">TheLocalPro</p>
        <h1 class="mt-3 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">Set a new password</h1>
        <p class="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          Choose a new password for your account.
        </p>
      </div>

      <UAlert
        v-if="notice"
        class="mt-6"
        :color="notice.color"
        variant="soft"
        :title="notice.title"
        :description="notice.description"
      />

      <UAlert
        v-else-if="!token"
        class="mt-6"
        color="error"
        variant="soft"
        title="Reset link missing"
        description="Open the password reset link from your email."
      />

      <UForm v-if="!done" :state="state" :validate="validate" novalidate class="mt-8 space-y-5" @submit="onSubmit">
        <UFormField name="password" label="New password" required>
          <AuthPasswordInput
            v-model="state.password"
            name="password"
            placeholder="At least 8 characters"
            icon="i-lucide-lock"
            autocomplete="new-password"
            :required="true"
            :disabled="submitting"
          />
        </UFormField>

        <UFormField name="confirmPassword" label="Confirm new password" required>
          <AuthPasswordInput
            v-model="state.confirmPassword"
            name="confirmPassword"
            placeholder="Confirm your password"
            icon="i-lucide-lock-keyhole"
            autocomplete="new-password"
            :required="true"
            :disabled="submitting"
          />
        </UFormField>

        <UButton type="submit" block :loading="submitting" :disabled="!token">
          Reset password
        </UButton>
      </UForm>

      <div v-else class="mt-8">
        <UButton to="/login" color="primary">Go to login</UButton>
      </div>
    </div>
  </UContainer>
</template>
