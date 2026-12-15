<script setup lang="ts">
const route = useRoute()

const isLogin = computed(() => route.path === '/login')
const isRegister = computed(() => route.path === '/register' || route.path === '/pro/register')
</script>

<template>
  <div class="auth-layout flex min-h-screen flex-col bg-default text-default">
    <a
      href="#main"
      class="sr-only rounded-md bg-primary px-4 py-2 text-sm font-medium text-inverted focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
    >
      Skip to content
    </a>

    <header class="sticky top-0 z-40 border-b border-default bg-default/90 backdrop-blur-md">
      <UContainer class="flex h-16 items-center justify-between gap-4">
        <NuxtLink to="/" aria-label="TheLocalPro home" class="shrink-0">
          <AppMark size="sm" />
        </NuxtLink>

        <div class="flex items-center gap-2 sm:gap-3">
          <UButton
            to="/support"
            label="Support"
            color="neutral"
            variant="ghost"
            size="sm"
            class="hidden md:inline-flex"
          />

          <UColorModeButton />

          <template v-if="isLogin">
            <span class="hidden text-xs text-muted sm:inline">
              New to TheLocalPro?
            </span>
            <UButton
              to="/register"
              label="Create account"
              color="primary"
              variant="solid"
              size="sm"
              trailing-icon="i-lucide-arrow-right"
            />
          </template>

          <template v-else-if="isRegister">
            <span class="hidden text-xs text-muted sm:inline">
              Already have an account?
            </span>
            <UButton
              to="/login"
              label="Sign in"
              color="neutral"
              variant="outline"
              size="sm"
            />
          </template>

          <template v-else>
            <UButton
              to="/login"
              label="Sign in"
              color="neutral"
              variant="ghost"
              size="sm"
            />
            <UButton
              to="/register"
              label="Create account"
              color="primary"
              variant="solid"
              size="sm"
            />
          </template>
        </div>
      </UContainer>
    </header>

    <main id="main" class="flex-1">
      <slot />
    </main>

    <AppFooter />
  </div>
</template>
