<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })

useSeoMeta({
  title: 'Create your account',
  description: 'Create a customer account to find verified local pros, get quotes, book work, and track home projects.',
  robots: 'noindex, follow',
})

interface CustomerRegisterState {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  location: string
  phone: string
  agreeToTerms: boolean
  receiveUpdates: boolean
}

const submitting = ref(false)
const notice = ref<{ title: string; description: string; color: 'neutral' | 'error' | 'success' } | null>(null)

const state = reactive<CustomerRegisterState>({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
  location: '',
  phone: '',
  agreeToTerms: false,
  receiveUpdates: false,
})

const { fetch: refreshSession } = useUserSession()
const route = useRoute()

const wantsPostJob = computed(() => route.query.intent === 'post-job' || route.query.redirectTo === '/post-job')

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

function validate(formState: Partial<CustomerRegisterState>): FormError[] {
  const errors: FormError[] = []

  if (!formState.firstName?.trim()) errors.push({ name: 'firstName', message: 'What should we call you?' })
  if (!formState.lastName?.trim()) errors.push({ name: 'lastName', message: 'Add your last name.' })
  if (!formState.email?.trim()) errors.push({ name: 'email', message: 'Enter your email address.' })
  else if (!isValidEmail(formState.email)) errors.push({ name: 'email', message: 'Enter a valid email address.' })
  if (!formState.password) errors.push({ name: 'password', message: 'Create a password.' })
  else if (formState.password.length < 8) errors.push({ name: 'password', message: 'Use at least 8 characters.' })
  if (!formState.confirmPassword) errors.push({ name: 'confirmPassword', message: 'Confirm your password.' })
  else if (formState.password && formState.confirmPassword !== formState.password) errors.push({ name: 'confirmPassword', message: 'Passwords don’t match.' })
  if (!formState.phone?.trim() || formState.phone.trim().length < 3) errors.push({ name: 'phone', message: 'Add your phone number.' })
  if (!formState.agreeToTerms) errors.push({ name: 'agreeToTerms', message: 'Please agree to the Terms and Privacy Policy.' })
  return errors
}

function getFetchErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const e = error as { statusMessage?: string; data?: { statusMessage?: string }; message?: string }
    return e.data?.statusMessage || e.statusMessage || e.message || fallback
  }
  return fallback
}

async function onSubmit(event: FormSubmitEvent<CustomerRegisterState>) {
  submitting.value = true
  notice.value = null

  try {
    const formState = event.data ?? state
    await $fetch('/api/auth/register', {
      method: 'POST',
      body: {
        firstName: formState.firstName.trim(),
        lastName: formState.lastName.trim(),
        email: formState.email.trim().toLowerCase(),
        password: formState.password,
        confirmPassword: formState.confirmPassword,
        location: formState.location?.trim() || '',
        phone: formState.phone.trim(),
        agreeToTerms: formState.agreeToTerms,
        receiveUpdates: formState.receiveUpdates,
      },
    })
    await refreshSession()
    await navigateTo(wantsPostJob.value ? '/post-job' : '/active-jobs')
  }
  catch (error) {
    notice.value = {
      title: 'We couldn’t create your account',
      description: getFetchErrorMessage(error, 'Please check your details and try again.'),
      color: 'error',
    }
  }
  finally { submitting.value = false }
}

function onValidationError() {
  notice.value = {
    title: 'Please check the highlighted fields',
    description: 'Complete required fields, match passwords, verify your phone number format, and agree to the Terms.',
    color: 'error',
  }
}
</script>

<template>
  <AuthShell
    title="Create your account"
    description="Find trusted help around your home. Get clear quotes, book verified pros, and keep every job in one place."
    max-width="max-w-xl"
  >
    <UForm :state="state" :validate="validate" novalidate class="space-y-4" @submit="onSubmit" @error="onValidationError">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <UFormField name="firstName" label="First name" required>
          <UInput
            v-model="state.firstName"
            name="firstName"
            placeholder="Alex"
            autocomplete="given-name"
            icon="i-lucide-user"
            class="w-full rounded-md"
            :disabled="submitting"
          />
        </UFormField>

        <UFormField name="lastName" label="Last name" required>
          <UInput
            v-model="state.lastName"
            name="lastName"
            placeholder="Morgan"
            autocomplete="family-name"
            class="w-full rounded-md"
            :disabled="submitting"
          />
        </UFormField>
      </div>

      <UFormField name="email" label="Email" required>
        <UInput
          v-model="state.email"
          name="email"
          type="email"
          placeholder="you@example.com"
          autocomplete="username"
          icon="i-lucide-mail"
          class="w-full rounded-md"
          :disabled="submitting"
        />
      </UFormField>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <UFormField name="password" label="Password" help="At least 8 characters." required>
          <AuthPasswordInput
            v-model="state.password"
            name="password"
            placeholder="Create a password"
            autocomplete="new-password"
            :required="true"
            :disabled="submitting"
          />
        </UFormField>

        <UFormField name="confirmPassword" label="Confirm password" required>
          <AuthPasswordInput
            v-model="state.confirmPassword"
            name="confirmPassword"
            placeholder="Type it again"
            autocomplete="new-password"
            :required="true"
            :disabled="submitting"
          />
        </UFormField>
      </div>

      <div class="rounded-md border border-default bg-muted/50 p-4">
        <p class="mb-4 text-sm font-semibold text-highlighted">Tell us where to find pros nearby</p>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <UFormField name="location" label="City or ZIP" hint="Optional">
            <UInput
              v-model="state.location"
              name="location"
              placeholder="Austin, TX or 78701"
              autocomplete="postal-code"
              icon="i-lucide-map-pin"
              class="w-full rounded-md"
              :disabled="submitting"
            />
          </UFormField>

          <UFormField name="phone" label="Phone" required help="We’ll send a one-time verification code.">
            <UInput
              v-model="state.phone"
              name="phone"
              type="tel"
              placeholder="+1 555 123 4567"
              autocomplete="tel"
              icon="i-lucide-phone"
              class="w-full rounded-md"
              :disabled="submitting"
            />
          </UFormField>
        </div>
      </div>

      <UFormField name="agreeToTerms" required>
        <UCheckbox v-model="state.agreeToTerms" name="agreeToTerms" :disabled="submitting">
          <template #label>
            <span class="text-sm leading-relaxed text-muted">
              I agree to TheLocalPro’s
              <NuxtLink to="/terms" class="font-medium text-primary underline">Terms</NuxtLink>,
              <NuxtLink to="/privacy" class="font-medium text-primary underline">Privacy Policy</NuxtLink>.
            </span>
          </template>
        </UCheckbox>
      </UFormField>

      <UCheckbox
        v-model="state.receiveUpdates"
        name="receiveUpdates"
        label="Send me home-project tips, local pro news, and occasional offers."
        :disabled="submitting"
      />

      <UButton
        type="submit"
        block
        size="lg"
        color="primary"
        trailing-icon="i-lucide-arrow-right"
        label="Agree and continue"
        :loading="submitting"
        :disabled="submitting"
      />

      <div aria-live="polite">
          <UAlert
            v-if="notice"
            :title="notice.title"
            :description="notice.description"
            :color="notice.color"
            variant="subtle"
            :icon="
              notice.color === 'error'
                ? 'i-lucide-circle-alert'
                : notice.color === 'success'
                  ? 'i-lucide-circle-check'
                  : 'i-lucide-info'
            "
          />
      </div>
    </UForm>

    <template #footer>
      Already have an account?
      <NuxtLink to="/login" class="font-semibold text-primary">Log in</NuxtLink>
    </template>

    <template #terms>
      <span class="inline-flex items-center justify-center gap-1.5">
        <UIcon name="i-lucide-shield-check" class="size-3.5 shrink-0 text-primary" aria-hidden="true" />
        Customer registration only. Service providers will have separate verified onboarding.
      </span>
    </template>
  </AuthShell>
</template>
