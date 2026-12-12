<template>
  <div class="flex min-h-screen flex-col bg-default text-default">
    <a
      href="#main"
      class="sr-only rounded-md bg-primary px-4 py-2 text-sm font-medium text-inverted focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
    >
      Skip to content
    </a>
    <AppHeader />
    <UMain id="main" class="flex-1">
      <slot />
    </UMain>
    <AppFooter />
  </div>
</template>
