<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })

useSeoMeta({
  title: 'Log in',
  description:
    'Log in to TheLocalPro to manage jobs, quotes, messages, and your account.',
  robots: 'noindex, follow',
})

interface LoginState {
  email: string
  password: string
  remember: boolean
}

const submitting = ref(false)
const notice = ref<{
  title: string
  description: string
  color: 'neutral' | 'error' | 'success'
} | null>(null)

const { fetch: refreshSession } = useUserSession()
const route = useRoute()

const state = reactive<LoginState>({
  email: '',
  password: '',
  remember: true,
})

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

function validate(formState: Partial<LoginState>): FormError[] {
  const errors: FormError[] = []

  if (!formState.email?.trim()) {
    errors.push({ name: 'email', message: 'Enter your email address.' })
  } else if (!isValidEmail(formState.email)) {
    errors.push({ name: 'email', message: 'Enter a valid email address.' })
  }

  if (!formState.password) {
    errors.push({ name: 'password', message: 'Enter your password.' })
  }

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

function dashboardForRole(role?: string): string {
  if (role === 'admin') return '/admin'
  return role === 'business' ? '/pro/onboarding' : '/active-jobs'
}

function safeRedirectTo(role?: string): string {
  const redirectTo = route.query.redirectTo
  if (
    typeof redirectTo === 'string' &&
    redirectTo.startsWith('/') &&
    !redirectTo.startsWith('//')
  ) {
    // Don't send a pro to a customer-only path or vice versa.
    if (role === 'admin') return redirectTo.startsWith('/admin') ? redirectTo : '/admin'
    if (role === 'business' && redirectTo.startsWith('/active-jobs'))
      return '/pro/onboarding'
    if (role !== 'business' && redirectTo.startsWith('/pro'))
      return '/active-jobs'
    return redirectTo
  }
  return dashboardForRole(role)
}

async function onSubmit(event: FormSubmitEvent<LoginState>) {
  submitting.value = true
  notice.value = null

  try {
    const formState = event.data ?? state
    const result = await $fetch<{ user: { role: string } }>('/api/auth/login', {
      method: 'POST',
      body: {
        email: formState.email.trim().toLowerCase(),
        password: formState.password,
        remember: formState.remember,
      },
    })
    await refreshSession()
    await navigateTo(safeRedirectTo(result.user?.role))
  } catch (error) {
    notice.value = {
      title: 'We couldn’t sign you in',
      description: getFetchErrorMessage(
        error,
        'Check your email and password and try again.',
      ),
      color: 'error',
    }
  } finally {
    submitting.value = false
  }
}

const highlights = [
  {
    icon: 'i-lucide-shield-check',
    text: 'Verified pros and protected account access',
  },
  {
    icon: 'i-lucide-message-square',
    text: 'Quotes, messages, and job updates in one place',
  },
  { icon: 'i-lucide-clock-3', text: 'Pick up right where you left off' },
]
</script>

<template>
  <UContainer class="py-8 sm:py-12 lg:py-16">
    <div
      class="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-default bg-default shadow-sm lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]"
    >
      <!-- Form side -->
      <div class="px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
        <div class="mx-auto max-w-md">
          <NuxtLink
            to="/"
            class="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-highlighted"
          >
            <UIcon
              name="i-lucide-arrow-left"
              class="size-4"
              aria-hidden="true"
            />
            Back to home
          </NuxtLink>

          <div class="mt-8">
            <p class="text-sm font-medium text-primary">TheLocalPro</p>
            <h1
              class="mt-3 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl"
            >
              Welcome back
            </h1>
            <p
              class="mt-3 max-w-sm text-sm leading-relaxed text-muted sm:text-base"
            >
              Log in to manage your jobs, quotes, and messages. Customers and
              service providers use the same account sign-in.
            </p>
          </div>

          <UForm
            :state="state"
            :validate="validate"
            novalidate
            class="mt-8 space-y-5"
            @submit="onSubmit"
          >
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
                :disabled="submitting"
              />
            </UFormField>

            <UFormField name="password" label="Password" required>
              <AuthPasswordInput
                v-model="state.password"
                name="password"
                placeholder="Enter your password"
                icon="i-lucide-lock"
                autocomplete="current-password"
                :required="true"
                :disabled="submitting"
              />
              <template #hint>
                <NuxtLink
                  to="/forgot-password"
                  class="text-xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </NuxtLink>
              </template>
            </UFormField>

            <div class="flex items-center justify-between gap-3">
              <UCheckbox
                v-model="state.remember"
                name="remember"
                label="Keep me signed in"
                :disabled="submitting"
              />
            </div>

            <UButton
              type="submit"
              block
              size="lg"
              label="Log in"
              trailing-icon="i-lucide-arrow-right"
              :loading="submitting"
              :disabled="submitting"
              :ui="{ trailingIcon: 'ms-0' }"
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

          <div class="mt-8 border-t border-default pt-6">
            <p class="text-sm text-muted">
              New to TheLocalPro?
              <NuxtLink
                to="/register"
                class="font-semibold text-primary hover:underline"
                >Create a customer account</NuxtLink
              >
            </p>
            <p class="mt-3 text-xs leading-relaxed text-muted">
              By logging in, you agree to our
              <NuxtLink
                to="/terms"
                class="font-medium text-default underline decoration-default underline-offset-2"
                >Terms</NuxtLink
              >
              and
              <NuxtLink
                to="/privacy"
                class="font-medium text-default underline decoration-default underline-offset-2"
                >Privacy Policy</NuxtLink
              >.
            </p>
          </div>
        </div>
      </div>

      <!-- Context side -->
      <div
        class="relative hidden border-l border-default bg-elevated/40 lg:block"
      >
        <div
          class="absolute inset-0 bg-[radial-gradient(circle_at_top_right,color-mix(in_oklch,var(--ui-primary)_18%,transparent),transparent_45%),radial-gradient(circle_at_bottom_left,color-mix(in_oklch,var(--ui-primary)_10%,transparent),transparent_40%)]"
          aria-hidden="true"
        />
        <div class="relative flex h-full flex-col justify-between p-10 xl:p-12">
          <div>
            <div
              class="inline-flex items-center gap-2 rounded-full border border-default bg-default/70 px-3 py-1 text-xs font-medium text-muted backdrop-blur"
            >
              <span
                class="size-1.5 rounded-full bg-success"
                aria-hidden="true"
              />
              Secure account access
            </div>

            <h2
              class="mt-8 max-w-sm text-2xl font-semibold tracking-tight text-highlighted xl:text-3xl"
            >
              Your home projects, handled with clarity.
            </h2>
            <p class="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Post work, compare quotes, message verified pros, and keep every
              detail in one trusted place.
            </p>

            <ul class="mt-10 space-y-4">
              <li
                v-for="item in highlights"
                :key="item.text"
                class="flex items-start gap-3"
              >
                <span
                  class="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary ring-1 ring-inset ring-primary/15"
                >
                  <UIcon :name="item.icon" class="size-4" aria-hidden="true" />
                </span>
                <span class="pt-1 text-sm leading-relaxed text-muted">{{
                  item.text
                }}</span>
              </li>
            </ul>
          </div>

          <div
            class="mt-10 rounded-xl border border-default bg-default/70 p-5 backdrop-blur"
          >
            <p class="text-sm font-medium text-highlighted">
              One login, the right workspace
            </p>
            <p class="mt-2 text-sm leading-relaxed text-muted">
              Customers land in their job dashboard. Service providers land in
              their pro workspace.
            </p>
          </div>
        </div>
      </div>
    </div>
  </UContainer>
</template>
