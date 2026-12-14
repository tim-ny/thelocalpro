<script setup lang="ts">
const route = useRoute()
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
            to="/settings"
            icon="i-lucide-settings"
            label="Settings"
            color="neutral"
            :variant="route.path.startsWith('/settings') ? 'soft' : 'ghost'"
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
