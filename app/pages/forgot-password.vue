<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })

useSeoMeta({
  title: 'Forgot password',
  description: 'Reset your TheLocalPro password.',
  robots: 'noindex, follow',
})

const submitting = ref(false)
const sent = ref(false)
const notice = ref<{ title: string; description: string; color: 'neutral' | 'error' | 'success' } | null>(null)
const state = reactive({ email: '' })

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

function validate(formState: Partial<typeof state>): FormError[] {
  const errors: FormError[] = []
  if (!formState.email?.trim()) errors.push({ name: 'email', message: 'Enter your email address.' })
  else if (!isValidEmail(formState.email)) errors.push({ name: 'email', message: 'Enter a valid email address.' })
  return errors
}

async function onSubmit(event: FormSubmitEvent<typeof state>) {
  submitting.value = true
  notice.value = null
  try {
    await $fetch('/api/auth/forgot-password', {
      method: 'POST',
      body: { email: event.data.email.trim().toLowerCase() },
    })
    sent.value = true
    notice.value = {
      title: 'Check your email',
      description: 'If an account exists for that email, we sent a password reset link.',
      color: 'success',
    }
  } catch (error: any) {
    notice.value = {
      title: 'Could not send reset link',
      description: error?.data?.statusMessage || error?.statusMessage || 'Please try again.',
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
        <h1 class="mt-3 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">Forgot your password?</h1>
        <p class="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          Enter your email and we’ll send you a link to reset your password.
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

      <UForm :state="state" :validate="validate" novalidate class="mt-8 space-y-5" @submit="onSubmit">
        <UFormField name="email" label="Email address" required>
          <UInput
            v-model="state.email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autocomplete="username"
            icon="i-lucide-mail"
            size="lg"
            class="w-full"
            :disabled="submitting || sent"
          />
        </UFormField>

        <UButton type="submit" block :loading="submitting" :disabled="sent">
          {{ sent ? 'Reset link sent' : 'Send reset link' }}
        </UButton>
      </UForm>
    </div>
  </UContainer>
</template>
