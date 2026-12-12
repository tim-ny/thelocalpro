<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })

useSeoMeta({
  title: 'Log in or sign up',
  description: 'Log in to TheLocalPro as a customer or service provider.',
  robots: 'noindex, follow',
})

type AccountRole = 'customer' | 'pro'

interface LoginState {
  email: string
  password: string
  remember: boolean
}

const role = ref<AccountRole>('customer')
const submitting = ref(false)
const notice = ref<{ title: string; description: string; color: 'neutral' | 'error' | 'success' } | null>(null)

const { fetch: refreshSession } = useUserSession()
const route = useRoute()

const state = reactive<LoginState>({
  email: '',
  password: '',
  remember: true,
})

const roleOptions = [
  {
    value: 'customer' as const,
    label: 'Customer',
    description: 'Find and book local pros',
    icon: 'i-lucide-house',
  },
  {
    value: 'pro' as const,
    label: 'Service provider',
    description: 'Manage leads and jobs',
    icon: 'i-lucide-hammer',
  },
]


function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

function validate(formState: Partial<LoginState>): FormError[] {
  const errors: FormError[] = []

  if (!formState.email?.trim()) {
    errors.push({ name: 'email', message: 'Enter your email address.' })
  }
  else if (!isValidEmail(formState.email)) {
    errors.push({ name: 'email', message: 'Enter a valid email address.' })
  }

  if (!formState.password) {
    errors.push({ name: 'password', message: 'Enter your password.' })
  }

  return errors
}

function getFetchErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const e = error as { statusMessage?: string; data?: { statusMessage?: string }; message?: string }
    return e.data?.statusMessage || e.statusMessage || e.message || fallback
  }
  return fallback
}

function safeRedirectTo(): string {
  const redirectTo = route.query.redirectTo
  if (typeof redirectTo !== 'string') return '/active-jobs'
  if (!redirectTo.startsWith('/') || redirectTo.startsWith('//')) return '/active-jobs'
  return redirectTo
}

async function onSubmit(event: FormSubmitEvent<LoginState>) {
  submitting.value = true
  notice.value = null

  try {
    const formState = event.data ?? state
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: {
        email: formState.email.trim().toLowerCase(),
        password: formState.password,
        remember: formState.remember,
        accountType: role.value,
      },
    })
    await refreshSession()
    await navigateTo(safeRedirectTo())
  }
  catch (error) {
    notice.value = {
      title: 'We couldn’t sign you in',
      description: getFetchErrorMessage(error, 'Check your email and password and try again.'),
      color: 'error',
    }
  }
  finally { submitting.value = false }
}

function onValidationError() {
  notice.value = {
    title: 'Please check the highlighted fields',
    description: 'We need a valid email and password to continue.',
    color: 'error',
  }
}

function onProvider(provider: string) {
  notice.value = {
    title: `${provider} isn’t connected yet`,
    description: 'Social sign-in will be added with authentication. You can use the email form design for now.',
    color: 'neutral',
  }
}

</script>

<template>
  <AuthShell
    title="Log in or sign up"
    description="Great local help starts here. Choose how you’re joining, then pick up where you left off."
  >
    <UFormField label="Who are you signing in as?" class="mb-5">
      <UTabs
        v-model="role"
        :items="roleOptions"
        :content="false"
        @update:model-value="notice = null"
      />
    </UFormField>

    <p class="mb-5 text-xs leading-relaxed text-muted">
      <template v-if="role === 'pro'">
        Service providers use the same sign in. Registration for service providers is coming separately.
      </template>
      <template v-else>
        Homeowners, renters, landlords, and property managers can log in as customers.
      </template>
    </p>

    <UForm :state="state" :validate="validate" novalidate class="space-y-4" @submit="onSubmit" @error="onValidationError">
      <UFormField name="email" label="Email" required>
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

      <UFormField name="password" label="Password" required>
        <AuthPasswordInput
          v-model="state.password"
          name="password"
          placeholder="Enter your password"
          autocomplete="current-password"
          :required="true"
          :disabled="submitting"
        />
        <template #hint>
          <NuxtLink
            to="/support"
            class="text-xs font-medium text-primary transition-colors"
          >
            Forgot password?
          </NuxtLink>
        </template>
      </UFormField>

      <UCheckbox v-model="state.remember" name="remember" label="Keep me signed in on this device" :disabled="submitting" />

      <UButton
        type="submit"
        block
        size="lg"
        color="primary"
        trailing-icon="i-lucide-arrow-right"
        label="Continue"
        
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

    <template #social>
      <AuthSocialAuthButtons @provider="onProvider" />
    </template>

    <template #footer>
      Don’t have an account?
      <NuxtLink to="/register" class="font-semibold text-primary">Create your account</NuxtLink>
      <span class="mx-1.5 text-muted" aria-hidden="true">·</span>
      <NuxtLink to="/" class="text-muted transition-colors">Back home</NuxtLink>
    </template>

    <template #terms>
      By continuing, you agree to TheLocalPro’s
      <NuxtLink to="/terms" class="font-medium text-primary">Terms</NuxtLink>
      and
      <NuxtLink to="/privacy" class="font-medium text-primary">Privacy Policy</NuxtLink>.
      We’ll never post without your permission.
    </template>
  </AuthShell>
</template>
