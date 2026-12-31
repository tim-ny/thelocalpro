<script setup lang="ts">
const route = useRoute()
const { user, clear } = useUserSession()
const impersonating = computed(() => Boolean((user.value as any)?.impersonatedBy))

const links = [
  { label: 'Dashboard', to: '/admin', icon: 'i-lucide-layout-dashboard' },
  { label: 'Customers', to: '/admin/customers', icon: 'i-lucide-users' },
  { label: 'Pros', to: '/admin/pros', icon: 'i-lucide-hammer' },
  { label: 'Jobs', to: '/admin/jobs', icon: 'i-lucide-briefcase' },
  { label: 'Categories', to: '/admin/categories', icon: 'i-lucide-folders' },
  { label: 'Services', to: '/admin/services', icon: 'i-lucide-wrench' },
  { label: 'Locations', to: '/admin/locations', icon: 'i-lucide-map-pin' },
  { label: 'Settings', to: '/admin/settings', icon: 'i-lucide-settings' },
]

async function logout() {
  await clear()
  await navigateTo('/login')
}

async function stopImpersonation() {
  await $fetch('/api/admin/impersonate/stop', { method: 'POST' })
  await navigateTo('/admin')
  await refreshNuxtData()
}
</script>

<template>
  <div class="min-h-screen bg-default">
    <div class="mx-auto grid max-w-7xl lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside class="border-b border-default bg-elevated/20 p-4 lg:min-h-screen lg:border-b-0 lg:border-r">
        <div class="mb-6">
          <NuxtLink to="/admin" class="flex items-center gap-2 font-semibold text-highlighted">
            <AppMark />
            <span>Admin</span>
          </NuxtLink>
          <p class="mt-2 text-xs text-muted">{{ (user as any)?.name || (user as any)?.email }}</p>
        </div>
        <nav class="space-y-1">
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="flex items-center gap-2 rounded-md px-3 py-2 text-sm"
            :class="route.path === link.to || (link.to !== '/admin' && route.path.startsWith(link.to)) ? 'bg-primary/10 text-primary font-medium' : 'text-muted hover:bg-elevated hover:text-highlighted'"
          >
            <UIcon :name="link.icon" class="size-4" />
            <span>{{ link.label }}</span>
          </NuxtLink>
        </nav>
        <div class="mt-6 border-t border-default pt-4">
          <UButton color="neutral" variant="ghost" icon="i-lucide-log-out" label="Log out" @click="logout" />
        </div>
      </aside>
      <main class="min-w-0 p-4 sm:p-6 lg:p-8">
        <slot />
      </main>
    </div>
  </div>
</template>
