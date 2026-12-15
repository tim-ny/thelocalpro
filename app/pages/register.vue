<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })

useSeoMeta({
  title: 'Create your account',
  description:
    'Create a customer account to find verified local pros, get quotes, book work, and track home projects.',
  robots: 'noindex, follow',
})

interface LocationOption {
  id: number
  name: string
  town: string
  region: string | null
  country: string
  postcode: string | null
  latitude: string
  longitude: string
}

interface CustomerRegisterState {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  location: string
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
const locating = ref(false)
const locationQuery = ref('')
const step = ref<1 | 2>(1)
const notice = ref<{
  title: string
  description: string
  color: 'neutral' | 'error' | 'success'
} | null>(null)
const selectedPhoneCountry = ref<(typeof phoneCountries)[number]>(
  phoneCountries[0],
)
const selectedLocation = ref<LocationOption | undefined>(undefined)

const state = reactive<CustomerRegisterState>({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
  location: '',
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

const { data: locationResults, refresh: refreshLocations } = await useAsyncData(
  'register-location-options',
  () =>
    $fetch<{ locations: LocationOption[] }>('/api/locations', {
      query: { q: locationQuery.value || undefined },
    }),
  { watch: [locationQuery] },
)

const locationItems = computed(() => locationResults.value?.locations ?? [])

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

function fullPhoneNumber(): string {
  const digits = state.phoneNational.replace(/[^\d]/g, '')
  return `${selectedPhoneCountry.value.dialCode}${digits}`
}

function validateStep1(formState: Partial<CustomerRegisterState>): FormError[] {
  const errors: FormError[] = []
  if (!formState.firstName?.trim())
    errors.push({ name: 'firstName', message: 'What should we call you?' })
  if (!formState.lastName?.trim())
    errors.push({ name: 'lastName', message: 'Add your last name.' })
  if (!formState.email?.trim())
    errors.push({ name: 'email', message: 'Enter your email address.' })
  else if (!isValidEmail(formState.email))
    errors.push({ name: 'email', message: 'Enter a valid email address.' })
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
  return errors
}

function validateStep2(formState: Partial<CustomerRegisterState>): FormError[] {
  const errors: FormError[] = []
  if (!formState.location?.trim())
    errors.push({ name: 'location', message: 'Select your city or area.' })
  const phoneDigits = (formState.phoneNational || '').replace(/[^\d]/g, '')
  if (!phoneDigits)
    errors.push({ name: 'phoneNational', message: 'Add your phone number.' })
  else if (phoneDigits.length < 7 || phoneDigits.length > 12)
    errors.push({
      name: 'phoneNational',
      message: 'Enter a valid phone number.',
    })
  if (!formState.agreeToTerms)
    errors.push({
      name: 'agreeToTerms',
      message: 'Please agree to the Terms and Privacy Policy.',
    })
  return errors
}

function validate(formState: Partial<CustomerRegisterState>): FormError[] {
  if (step.value === 1) return validateStep1(formState)
  return [...validateStep1(formState), ...validateStep2(formState)]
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

function goToStep2() {
  notice.value = null
  step.value = 2
}

function onLocationSelect(value: unknown) {
  const option = value as LocationOption | undefined
  selectedLocation.value = option
  state.location = option?.name || ''
}

async function detectLocation() {
  if (!navigator.geolocation) {
    notice.value = {
      title: 'Location not available',
      description: 'Your browser does not support location detection.',
      color: 'error',
    }
    return
  }

  locating.value = true
  notice.value = null
  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        const result = await $fetch<{ locations: LocationOption[] }>(
          '/api/locations',
          {
            query: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              limit: 1,
            },
          },
        )
        const nearest = result.locations[0]
        if (nearest) {
          selectedLocation.value = nearest
          state.location = nearest.name
          locationQuery.value = nearest.name
          await refreshLocations()
        } else {
          notice.value = {
            title: 'No nearby location found',
            description: 'Choose the closest city from the list.',
            color: 'neutral',
          }
        }
      } catch (error) {
        notice.value = {
          title: 'Could not detect location',
          description: getFetchErrorMessage(
            error,
            'Choose your city from the list.',
          ),
          color: 'error',
        }
      } finally {
        locating.value = false
      }
    },
    () => {
      locating.value = false
      notice.value = {
        title: 'Location permission denied',
        description: 'Allow location access or choose your city from the list.',
        color: 'error',
      }
    },
    { enableHighAccuracy: false, timeout: 10000 },
  )
}

async function onSubmit(event: FormSubmitEvent<CustomerRegisterState>) {
  if (step.value === 1) {
    goToStep2()
    return
  }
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
        location: formState.location.trim(),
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
      <!-- Visual side -->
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
          <div class="mt-8 grid gap-3 sm:grid-cols-2">
            <div
              class="rounded-lg border border-white/15 bg-white/10 p-4 backdrop-blur"
            >
              <p class="text-sm font-medium text-white">
                Verified professionals
              </p>
              <p class="mt-1 text-xs leading-relaxed text-white/75">
                Profiles, reviews, and clear job details.
              </p>
            </div>
            <div
              class="rounded-lg border border-white/15 bg-white/10 p-4 backdrop-blur"
            >
              <p class="text-sm font-medium text-white">Simple next steps</p>
              <p class="mt-1 text-xs leading-relaxed text-white/75">
                Post a job and get matched nearby.
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Form side -->
      <div class="px-6 py-8 sm:px-10 sm:py-10 lg:px-12 xl:px-14">
        <div class="mx-auto max-w-xl">
          <p class="text-sm font-medium text-primary">Create your account</p>
          <h1
            class="mt-3 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl"
          >
            Get started with TheLocalPro
          </h1>
          <p class="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Create a customer account to post jobs, compare quotes, and book
            trusted local pros.
          </p>

          <!-- Step indicator -->
          <div
            class="mt-8 flex items-center gap-3"
            aria-label="Registration progress"
          >
            <div class="flex items-center gap-2">
              <span
                class="flex size-7 items-center justify-center rounded-full text-xs font-semibold"
                :class="
                  step === 1
                    ? 'bg-primary text-inverted'
                    : 'bg-primary/15 text-primary'
                "
                >1</span
              >
              <span
                class="text-sm font-medium"
                :class="step === 1 ? 'text-highlighted' : 'text-muted'"
                >Account</span
              >
            </div>
            <div class="h-px flex-1 bg-default" aria-hidden="true" />
            <div class="flex items-center gap-2">
              <span
                class="flex size-7 items-center justify-center rounded-full text-xs font-semibold"
                :class="
                  step === 2
                    ? 'bg-primary text-inverted'
                    : 'bg-muted text-muted'
                "
                >2</span
              >
              <span
                class="text-sm font-medium"
                :class="step === 2 ? 'text-highlighted' : 'text-muted'"
                >Location & phone</span
              >
            </div>
          </div>

          <UForm
            :state="state"
            :validate="validate"
            novalidate
            class="mt-8 space-y-5"
            @submit="onSubmit"
          >
            <div v-if="step === 1" class="space-y-5">
              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <UFormField name="firstName" label="First name" required>
                  <UInput
                    v-model="state.firstName"
                    name="firstName"
                    placeholder="Alex"
                    autocomplete="given-name"
                    icon="i-lucide-user"
                    class="w-full"
                    :disabled="submitting"
                  />
                </UFormField>
                <UFormField name="lastName" label="Last name" required>
                  <UInput
                    v-model="state.lastName"
                    name="lastName"
                    placeholder="Morgan"
                    autocomplete="family-name"
                    class="w-full"
                    :disabled="submitting"
                  />
                </UFormField>
              </div>

              <UFormField name="email" label="Email address" required>
                <UInput
                  v-model="state.email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autocomplete="username"
                  icon="i-lucide-mail"
                  class="w-full"
                  :disabled="submitting"
                />
              </UFormField>

              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <UFormField
                  name="password"
                  label="Password"
                  help="At least 8 characters."
                  required
                >
                  <AuthPasswordInput
                    v-model="state.password"
                    name="password"
                    placeholder="Create a password"
                    autocomplete="new-password"
                    :required="true"
                    :disabled="submitting"
                  />
                </UFormField>
                <UFormField
                  name="confirmPassword"
                  label="Confirm password"
                  required
                >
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

              <UButton
                type="submit"
                block
                size="lg"
                color="primary"
                trailing-icon="i-lucide-arrow-right"
                label="Continue"
                :ui="{ trailingIcon: 'ms-0' }"
              />
            </div>

            <div v-else class="space-y-5">
              <div
                class="rounded-xl border border-default bg-muted/20 p-4 sm:p-5"
              >
                <div class="flex items-start justify-between gap-3">
                  <div>
                    <p class="text-sm font-semibold text-highlighted">
                      Where do you need service?
                    </p>
                    <p class="mt-1 text-xs leading-relaxed text-muted">
                      Pick a location so we can match you with nearby pros.
                    </p>
                  </div>
                  <UButton
                    type="button"
                    label="Use my location"
                    icon="i-lucide-locate-fixed"
                    color="neutral"
                    variant="ghost"
                    size="xs"
                    :loading="locating"
                    :disabled="submitting || locating"
                    @click="detectLocation"
                  />
                </div>

                <div class="mt-4 grid grid-cols-1 gap-4">
                  <UFormField name="location" label="City or area" required>
                    <UInputMenu
                      v-model="selectedLocation"
                      v-model:query="locationQuery"
                      :items="locationItems"
                      label-key="name"
                      ignore-filter
                      placeholder="Search for your city"
                      icon="i-lucide-map-pin"
                      class="w-full"
                      :disabled="submitting"
                      @update:model-value="onLocationSelect"
                    >
                      <template #item-label="{ item }">
                        <span class="truncate">{{
                          (item as LocationOption).name
                        }}</span>
                      </template>
                    </UInputMenu>
                  </UFormField>

                  <UFormField
                    name="phoneNational"
                    label="Phone number"
                    required
                    help="We’ll send a one-time verification code."
                  >
                    <UFieldGroup class="w-full">
                      <USelectMenu
                        v-model="selectedPhoneCountry"
                        :items="[...phoneCountries]"
                        :search-input="false"
                        label-key="label"
                        class="w-32"
                        :disabled="submitting"
                      >
                        <template #leading>
                          <span class="text-base">{{
                            selectedPhoneCountry.flag
                          }}</span>
                        </template>
                        <template #default>
                          <span class="truncate text-sm">{{
                            selectedPhoneCountry.dialCode
                          }}</span>
                        </template>
                        <template #item-leading="{ item }">
                          <span class="text-base">{{
                            (item as (typeof phoneCountries)[number]).flag
                          }}</span>
                        </template>
                        <template #item-label="{ item }">
                          <span
                            >{{
                              (item as (typeof phoneCountries)[number]).label
                            }}
                            ({{
                              (item as (typeof phoneCountries)[number])
                                .dialCode
                            }})</span
                          >
                        </template>
                      </USelectMenu>

                      <UInput
                        v-model="state.phoneNational"
                        name="phoneNational"
                        type="tel"
                        :placeholder="
                          selectedPhoneCountry.code === 'KE'
                            ? '712 345 678'
                            : selectedPhoneCountry.code === 'GB'
                              ? '7400 123456'
                              : selectedPhoneCountry.code === 'PH'
                                ? '917 123 4567'
                                : '812 3456 7890'
                        "
                        autocomplete="tel-national"
                        class="w-full"
                        :disabled="submitting"
                      />
                    </UFieldGroup>
                  </UFormField>
                </div>
              </div>

              <UFormField name="agreeToTerms" required>
                <UCheckbox
                  v-model="state.agreeToTerms"
                  name="agreeToTerms"
                  :disabled="submitting"
                >
                  <template #label>
                    <span class="text-sm leading-relaxed text-muted">
                      I agree to TheLocalPro’s
                      <NuxtLink
                        to="/terms"
                        class="font-medium text-primary underline underline-offset-2"
                        >Terms</NuxtLink
                      >
                      and
                      <NuxtLink
                        to="/privacy"
                        class="font-medium text-primary underline underline-offset-2"
                        >Privacy Policy</NuxtLink
                      >.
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

              <div class="flex flex-col-reverse gap-3 sm:flex-row">
                <UButton
                  type="button"
                  color="neutral"
                  variant="outline"
                  size="lg"
                  label="Back"
                  icon="i-lucide-arrow-left"
                  class="sm:w-auto"
                  :disabled="submitting"
                  @click="step = 1; notice = null"
                />
                <UButton
                  type="submit"
                  block
                  size="lg"
                  color="primary"
                  trailing-icon="i-lucide-arrow-right"
                  label="Create account"
                  :loading="submitting"
                  :disabled="submitting"
                  :ui="{ trailingIcon: 'ms-0' }"
                />
              </div>
            </div>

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

          <p class="mt-6 text-sm text-muted">
            Already have an account?
            <NuxtLink
              to="/login"
              class="font-semibold text-primary hover:underline"
              >Log in</NuxtLink
            >
          </p>
        </div>
      </div>
    </div>
  </UContainer>
</template>
