<script setup lang="ts">
const route = useRoute()
const { user } = useUserSession()
const isPro = computed(() => user.value?.role === 'business')
const settingsTo = computed(() => isPro.value ? '/pro/settings/owner/profile' : '/settings')
const settingsActive = computed(() => route.path.startsWith('/settings') || route.path.startsWith('/pro/settings'))
</script>

<template>
  <div class="min-h-screen bg-default text-default">
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 rounded-md bg-primary px-4 py-2 text-sm text-inverted">Skip to content</a>
    <header class="sticky top-0 z-40 border-b border-default bg-default/85 backdrop-blur">
      <UContainer class="flex h-16 items-center justify-between gap-4">
        <AppLogo size="sm" />
        <div class="flex items-center gap-1">
          <!-- Settings lives in the top bar on mobile; desktop keeps it in the dashboard tabs. -->
          <UButton
            :to="settingsTo"
            icon="i-lucide-settings"
            label="Settings"
            color="neutral"
            :variant="settingsActive ? 'soft' : 'ghost'"
            size="sm"
            class="lg:hidden"
          />
          <slot name="header-right" />
        </div>
      </UContainer>
    </header>
    <main id="main" class="pb-4 lg:pb-8"><slot /></main>
    <DashboardJobPostModal />
    <AppFooter />
  </div>
</template>
