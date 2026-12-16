<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })
useSeoMeta({
  title: 'Create a pro account',
  description: 'Register as a service provider on TheLocalPro.',
  robots: 'noindex, follow',
})

const state = reactive({
  ownerName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  agreeToTerms: false,
})

const submitting = ref(false)
const notice = ref<{
  color: 'error' | 'success'
  title: string
  description?: string
} | null>(null)
const { fetch: refreshSession } = useUserSession()

function validate(s: Partial<typeof state>): FormError[] {
  const errors: FormError[] = []
  if (!s.ownerName?.trim())
    errors.push({ name: 'ownerName', message: 'Your name is required.' })
  if (!s.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email))
    errors.push({ name: 'email', message: 'Enter a valid email.' })
  if (!s.phone?.trim() || s.phone.trim().length < 7)
    errors.push({ name: 'phone', message: 'Enter a valid phone number.' })
  if (!s.password || s.password.length < 8)
    errors.push({ name: 'password', message: 'Use at least 8 characters.' })
  if (s.confirmPassword !== s.password)
    errors.push({ name: 'confirmPassword', message: 'Passwords don’t match.' })
  if (!s.agreeToTerms)
    errors.push({
      name: 'agreeToTerms',
      message: 'You must agree to the terms.',
    })
  return errors
}

async function onSubmit(_event: FormSubmitEvent<typeof state>) {
  submitting.value = true
  notice.value = null
  try {
    await $fetch('/api/auth/register-pro', { method: 'POST', body: state })
    await refreshSession()
    await navigateTo('/pro/onboarding')
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string }; message?: string }
    notice.value = {
      color: 'error',
      title: 'Could not create account',
      description:
        err.data?.statusMessage || err.message || 'Please try again.',
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UContainer class="py-8 sm:py-12 lg:py-16">
    <div
      class="mx-auto grid max-w-6xl overflow-hidden rounded-2xl border border-default bg-default shadow-sm lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
    >
      <div class="relative hidden border-r border-default bg-muted/20 lg:block">
        <NuxtImg
          src="https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&h=1600&q=80"
          alt="Service professionals planning work"
          class="absolute inset-0 size-full object-cover"
          width="1200"
          height="1600"
          loading="eager"
          fetchpriority="high"
          preload
        />
        <div
          class="absolute inset-0 bg-linear-to-t from-black/70 via-black/25 to-black/10"
          aria-hidden="true"
        />
        <div class="relative flex h-full flex-col justify-end p-10 xl:p-14">
          <p class="text-sm font-medium text-white/80">TheLocalPro for Pros</p>
          <h2
            class="mt-4 max-w-md text-3xl font-semibold tracking-tight text-white xl:text-4xl"
          >
            Grow your service business.
          </h2>
          <p class="mt-4 max-w-md text-sm leading-relaxed text-white/80">
            Create a free pro account, complete onboarding, and get ready for
            matched local leads.
          </p>
        </div>
      </div>

      <div class="px-6 py-8 sm:px-10 sm:py-10 lg:px-12 xl:px-14">
        <div class="mx-auto max-w-xl">
          <p class="text-sm font-medium text-primary">
            Service provider account
          </p>
          <h1
            class="mt-3 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl"
          >
            Join as a Pro
          </h1>
          <p class="mt-3 text-sm leading-relaxed text-muted">
            First-time onboarding is free. You can set up your business profile
            after creating your account.
          </p>

          <UForm
            :state="state"
            :validate="validate"
            class="mt-8 space-y-5"
            @submit="onSubmit"
          >
            <UFormField label="Full name" name="ownerName" required>
              <UInput
                v-model="state.ownerName"
                icon="i-lucide-user"
                placeholder="Your name"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Email" name="email" required>
              <UInput
                v-model="state.email"
                type="email"
                icon="i-lucide-mail"
                placeholder="you@business.com"
                class="w-full"
              />
            </UFormField>
            <UFormField label="Phone number" name="phone" required>
              <UInput
                v-model="state.phone"
                icon="i-lucide-phone"
                placeholder="+254..."
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Password"
              name="password"
              required
              help="At least 8 characters."
            >
              <UInput
                v-model="state.password"
                type="password"
                icon="i-lucide-lock"
                placeholder="Create a password"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Confirm password"
              name="confirmPassword"
              required
            >
              <UInput
                v-model="state.confirmPassword"
                type="password"
                icon="i-lucide-lock-keyhole"
                placeholder="Confirm password"
                class="w-full"
              />
            </UFormField>
            <UFormField name="agreeToTerms">
              <UCheckbox
                v-model="state.agreeToTerms"
                label="I agree to the Terms and Privacy Policy"
              />
            </UFormField>

            <UAlert
              v-if="notice"
              :color="notice.color"
              variant="subtle"
              :title="notice.title"
              :description="notice.description"
            />
            <UButton
              type="submit"
              block
              size="lg"
              label="Create pro account"
              :loading="submitting"
              :ui="{ trailingIcon: 'ms-0' }"
            />
          </UForm>

          <p class="mt-6 text-sm text-muted">
            Already have an account?
            <NuxtLink
              to="/login"
              class="font-medium text-primary hover:underline"
              >Log in</NuxtLink
            >
          </p>
        </div>
      </div>
    </div>
  </UContainer>
</template>
