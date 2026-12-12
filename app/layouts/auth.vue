<script setup lang="ts">
const currentYear = new Date().getFullYear()
</script>

<template>
  <div class="auth-layout flex min-h-screen flex-col bg-default text-default">
    <a
      href="#main"
      class="sr-only rounded-md bg-primary px-4 py-2 text-sm font-medium text-inverted focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
    >
      Skip to content
    </a>

    <header class="sticky top-0 z-40 border-b border-default bg-default/85 backdrop-blur">
      <UContainer class="flex h-16 items-center justify-between gap-4">
        <AppLogo size="sm" />
        <div class="flex items-center gap-1">
          <UColorModeButton color="neutral" variant="ghost" />
          <UButton
            to="/"
            label="Back home"
            color="neutral"
            variant="ghost"
            icon="i-lucide-arrow-left"
            class="hidden sm:inline-flex"
          />
        </div>
      </UContainer>
    </header>

    <main id="main" class="flex-1">
      <slot />
    </main>

    <footer class="border-t border-default py-5">
      <UContainer class="flex flex-col items-center justify-between gap-3 text-xs text-muted sm:flex-row">
        <p>© {{ currentYear }} TheLocalPro. All rights reserved.</p>
        <nav aria-label="Auth footer" class="flex items-center gap-4">
          <NuxtLink to="/privacy">Privacy</NuxtLink>
          <NuxtLink to="/terms">Terms</NuxtLink>
          <NuxtLink to="/support">Support</NuxtLink>
          <NuxtLink to="/accessibility">Accessibility</NuxtLink>
        </nav>
      </UContainer>
    </footer>
  </div>
</template>
