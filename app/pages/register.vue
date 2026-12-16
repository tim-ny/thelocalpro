<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })
useSeoMeta({
  title: 'Create your account',
  description:
    'Create a customer account to post jobs, get quotes, and book trusted local pros.',
  robots: 'noindex, follow',
})

interface CustomerRegisterState {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  phoneNational: string
  agreeToTerms: boolean
  receiveUpdates: boolean
}

const phoneCountries = [
  { label: 'Kenya', code: 'KE', dialCode: '+254', flag: '🇰🇪' },
  { label: 'United Kingdom', code: 'GB', dialCode: '+44', flag: '🇬🇧' },
  { label: 'Philippines', code: 'PH', dialCode: '+63', flag: '🇵🇭' },
  { label: 'Indonesia', code: 'ID', dialCode: '+62', flag: '🇮🇩' },
] as const

const submitting = ref(false)
const notice = ref<{
  title: string
  description: string
  color: 'neutral' | 'error' | 'success'
} | null>(null)
const selectedPhoneCountry = ref<(typeof phoneCountries)[number]>(
  phoneCountries[0],
)
const state = reactive<CustomerRegisterState>({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
  phoneNational: '',
  agreeToTerms: false,
  receiveUpdates: false,
})

const { fetch: refreshSession } = useUserSession()
const route = useRoute()
const wantsPostJob = computed(
  () =>
    route.query.intent === 'post-job' || route.query.redirectTo === '/post-job',
)

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}
function fullPhoneNumber(): string {
  return `${selectedPhoneCountry.value.dialCode}${state.phoneNational.replace(/[^\d]/g, '')}`
}

function validate(formState: Partial<CustomerRegisterState>): FormError[] {
  const errors: FormError[] = []
  if (!formState.firstName?.trim())
    errors.push({ name: 'firstName', message: 'First name is required.' })
  if (!formState.lastName?.trim())
    errors.push({ name: 'lastName', message: 'Last name is required.' })
  if (!formState.email?.trim())
    errors.push({ name: 'email', message: 'Email is required.' })
  else if (!isValidEmail(formState.email))
    errors.push({ name: 'email', message: 'Enter a valid email address.' })
  const phoneDigits = (formState.phoneNational || '').replace(/[^\d]/g, '')
  if (!phoneDigits)
    errors.push({ name: 'phoneNational', message: 'Phone number is required.' })
  else if (phoneDigits.length < 7 || phoneDigits.length > 12)
    errors.push({
      name: 'phoneNational',
      message: 'Enter a valid phone number.',
    })
  if (!formState.password)
    errors.push({ name: 'password', message: 'Create a password.' })
  else if (formState.password.length < 8)
    errors.push({ name: 'password', message: 'Use at least 8 characters.' })
  if (!formState.confirmPassword)
    errors.push({ name: 'confirmPassword', message: 'Confirm your password.' })
  else if (
    formState.password &&
    formState.confirmPassword !== formState.password
  )
    errors.push({ name: 'confirmPassword', message: 'Passwords don’t match.' })
  if (!formState.agreeToTerms)
    errors.push({
      name: 'agreeToTerms',
      message: 'Please agree to the Terms and Privacy Policy.',
    })
  return errors
}

function getFetchErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const e = error as {
      statusMessage?: string
      data?: { statusMessage?: string }
      message?: string
    }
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
        phone: fullPhoneNumber(),
        agreeToTerms: formState.agreeToTerms,
        receiveUpdates: formState.receiveUpdates,
      },
    })
    await refreshSession()
    await navigateTo(wantsPostJob.value ? '/post-job' : '/active-jobs')
  } catch (error) {
    notice.value = {
      title: 'We couldn’t create your account',
      description: getFetchErrorMessage(
        error,
        'Please check your details and try again.',
      ),
      color: 'error',
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <UContainer class="py-8 sm:py-12 lg:py-16">
    <div
      class="mx-auto grid max-w-7xl overflow-hidden rounded-2xl border border-default bg-default shadow-sm lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
    >
      <div class="relative hidden border-r border-default bg-muted/20 lg:block">
        <NuxtImg
          src="https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&h=1600&q=80"
          alt="Warm, well-lit home interior"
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
          <p class="text-sm font-medium text-white/80">TheLocalPro</p>
          <h2
            class="mt-4 max-w-md text-3xl font-semibold tracking-tight text-white xl:text-4xl"
          >
            A better way to get home work done.
          </h2>
          <p class="mt-4 max-w-md text-sm leading-relaxed text-white/80">
            Find verified local pros, compare clear quotes, and keep every
            project detail in one place.
          </p>
        </div>
      </div>

      <div class="px-6 py-8 sm:px-10 sm:py-10 lg:px-12 xl:px-14">
        <div class="mx-auto max-w-xl">
          <p class="text-sm font-medium text-primary">Create your account</p>
          <h1
            class="mt-3 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl"
          >
            Get started with TheLocalPro
          </h1>
          <p class="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            One simple form to create your customer account.
          </p>

          <UAlert
            v-if="wantsPostJob"
            class="mt-6"
            color="neutral"
            variant="subtle"
            title="Finish signing up to post your job"
            description="Your job draft stays on this device and opens after sign-in."
            icon="i-lucide-briefcase"
          />

          <UForm
            :state="state"
            :validate="validate"
            class="mt-8 space-y-5"
            @submit="onSubmit"
          >
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <UFormField label="First name" name="firstName" required
                ><UInput
                  v-model="state.firstName"
                  icon="i-lucide-user"
                  placeholder="Jane"
                  size="lg"
                  class="w-full"
              /></UFormField>
              <UFormField label="Last name" name="lastName" required
                ><UInput
                  v-model="state.lastName"
                  icon="i-lucide-user"
                  placeholder="Doe"
                  size="lg"
                  class="w-full"
              /></UFormField>
            </div>

            <UFormField label="Email address" name="email" required
              ><UInput
                v-model="state.email"
                type="email"
                icon="i-lucide-mail"
                placeholder="you@example.com"
                size="lg"
                class="w-full"
            /></UFormField>

            <UFormField label="Phone number" name="phoneNational" required>
              <UFieldGroup class="w-full">
                <USelectMenu
                  v-model="selectedPhoneCountry"
                  :items="[...phoneCountries]"
                  :search-input="false"
                  size="lg"
                  class="w-36 shrink-0"
                  :ui="{ content: 'min-w-56' }"
                >
                  <template #leading
                    ><span class="text-base leading-none">{{
                      selectedPhoneCountry.flag
                    }}</span></template
                  >
                  <template #default
                    ><span class="truncate text-sm text-highlighted">{{
                      selectedPhoneCountry.dialCode
                    }}</span></template
                  >
                  <template #item-leading="{ item }"
                    ><span class="text-base leading-none">{{
                      item.flag
                    }}</span></template
                  >
                  <template #item-label="{ item }"
                    ><span class="truncate"
                      >{{ item.label }} {{ item.dialCode }}</span
                    ></template
                  >
                </USelectMenu>
                <UInput
                  v-model="state.phoneNational"
                  type="tel"
                  inputmode="tel"
                  autocomplete="tel-national"
                  placeholder="712 345 678"
                  size="lg"
                  class="min-w-0 flex-1"
                />
              </UFieldGroup>
            </UFormField>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <UFormField label="Password" name="password" required
                ><UInput
                  v-model="state.password"
                  type="password"
                  icon="i-lucide-lock"
                  placeholder="Create a password"
                  size="lg"
                  class="w-full"
              /></UFormField>
              <UFormField
                label="Confirm password"
                name="confirmPassword"
                required
                ><UInput
                  v-model="state.confirmPassword"
                  type="password"
                  icon="i-lucide-lock"
                  placeholder="Confirm password"
                  size="lg"
                  class="w-full"
              /></UFormField>
            </div>

            <div
              class="space-y-3 rounded-xl border border-default bg-muted/10 p-4"
            >
              <UFormField name="agreeToTerms">
                <UCheckbox
                  v-model="state.agreeToTerms"
                  name="agreeToTerms"
                  required
                  label="I agree to the Terms of Service and Privacy Policy"
                >
                  <template #label>
                    <span class="text-sm text-muted"
                      >I agree to the
                      <NuxtLink
                        to="/terms"
                        class="font-medium text-primary hover:underline"
                        >Terms of Service</NuxtLink
                      >
                      and
                      <NuxtLink
                        to="/privacy"
                        class="font-medium text-primary hover:underline"
                        >Privacy Policy</NuxtLink
                      ></span
                    >
                  </template>
                </UCheckbox>
              </UFormField>
              <UCheckbox
                v-model="state.receiveUpdates"
                name="receiveUpdates"
                label="Send me occasional product tips and updates"
              />
            </div>

            <UAlert
              v-if="notice"
              :title="notice.title"
              :description="notice.description"
              :color="notice.color"
              variant="subtle"
            />

            <UButton
              type="submit"
              label="Create account"
              size="lg"
              block
              :loading="submitting"
              :ui="{ trailingIcon: 'ms-0' }"
              class="cursor-pointer"
            />
          </UForm>

          <div class="mt-8 space-y-3 text-center">
            <UButton
              to="/pro/register"
              label="Register as a service provider instead"
              color="neutral"
              variant="link"
              size="sm"
            />
            <p class="text-sm text-muted">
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
    </div>
  </UContainer>
</template>
