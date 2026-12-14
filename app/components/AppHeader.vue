<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const { loggedIn } = useUserSession()

const navItems: NavigationMenuItem[] = [
  { label: 'Find Pros', to: '/find-pros' },
  { label: 'Categories', to: '/categories' },
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'For Pros', to: '/#for-pros' },
  { label: 'Pricing', to: '/for-pros' },
  { label: 'FAQ', to: '/support' },
]

const mobileItems: NavigationMenuItem[] = [
  ...navItems,
  { label: 'Trust & Safety', to: '/#trust-safety' },
  { label: 'Support', to: '/support' },
]

const isScrolled = ref(false)

onMounted(() => {
  const onScroll = () => {
    isScrolled.value = window.scrollY > 8
  }
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  onUnmounted(() => window.removeEventListener('scroll', onScroll))
})
</script>

<template>
  <UHeader
    title="TheLocalPro"
    to="/"
    :toggle="{ color: 'neutral', variant: 'ghost' }"
    :class="isScrolled ? 'shadow-sm' : ''"
    class="transition-shadow duration-200"
  >
    <template #title>
      <AppMark />
    </template>

    <UNavigationMenu :items="navItems" />

    <template #right>
      <PwaInstallButton class="hidden sm:flex" />
      <UColorModeButton />
      <UButton
        v-if="loggedIn"
        to="/settings"
        icon="i-lucide-settings"
        label="Settings"
        color="neutral"
        variant="ghost"
        class="lg:hidden"
      />
      <UButton
        v-if="!loggedIn"
        to="/login"
        label="Sign in"
        color="neutral"
        variant="ghost"
        class="hidden sm:inline-flex"
      />
      <UButton
        v-if="!loggedIn"
        to="/register"
        label="Register"
        icon="i-lucide-user-plus"
        class="hidden lg:inline-flex"
      />
      <UButton
        v-if="loggedIn"
        to="/active-jobs"
        label="Dashboard"
        color="neutral"
        variant="ghost"
        icon="i-lucide-layout-dashboard"
        class="hidden sm:inline-flex"
      />
    </template>

    <template #body>
      <UNavigationMenu
        :items="mobileItems"
        orientation="vertical"
        class="-mx-2.5"
      />
      <div class="mt-4 flex flex-col gap-2 border-t border-default pt-4">
        <UButton
          v-if="loggedIn"
          to="/active-jobs"
          label="Dashboard"
          color="neutral"
          variant="outline"
          block
          :ui="{ trailingIcon: 'ms-0' }"
        />
        <UButton
          v-if="!loggedIn"
          to="/login"
          label="Sign in"
          color="neutral"
          variant="outline"
          block
          :ui="{ trailingIcon: 'ms-0' }"
        />
        <UButton
          v-if="!loggedIn"
          to="/register"
          label="Create customer account"
          block
          :ui="{ trailingIcon: 'ms-0' }"
        />
        <UButton
          to="/for-pros"
          label="Join as a Pro"
          color="primary"
          variant="soft"
          block
          :ui="{ trailingIcon: 'ms-0' }"
        />
      </div>
    </template>
  </UHeader>
</template>
