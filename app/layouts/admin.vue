<script setup lang="ts">
const route = useRoute()
const { user, clear } = useUserSession()

const links = [
  { label: 'Dashboard', to: '/admin', icon: 'i-lucide-layout-dashboard' },
  { label: 'Customers', to: '/admin/customers', icon: 'i-lucide-users' },
  { label: 'Pros', to: '/admin/pros', icon: 'i-lucide-hammer' },
  { label: 'Jobs', to: '/admin/jobs', icon: 'i-lucide-briefcase' },
  { label: 'Reviews', to: '/admin/reviews', icon: 'i-lucide-star' },
  { label: 'Categories', to: '/admin/categories', icon: 'i-lucide-folders' },
  { label: 'Locations', to: '/admin/locations', icon: 'i-lucide-map-pin' },
  { label: 'Settings', to: '/admin/settings', icon: 'i-lucide-settings' },
]

const searchOpen = ref(false)
const searchQ = ref('')
const searchResults = ref<Array<{ type:string; label:string; description:string; to:string }>>([])
const searching = ref(false)
let searchTimer: ReturnType<typeof setTimeout> | null = null

watch(searchQ, (q) => {
  if (searchTimer) clearTimeout(searchTimer)
  const needle = q.trim()
  if (!needle) { searchResults.value = []; return }
  searchTimer = setTimeout(async () => {
    searching.value = true
    try {
      const res = await $fetch<{ results: typeof searchResults.value }>('/api/admin/search', { query: { q: needle } })
      searchResults.value = res.results || []
    } finally { searching.value = false }
  }, 250)
})

function openSearch() { searchOpen.value = true; searchQ.value = ''; searchResults.value = [] }
async function goResult(to: string) { searchOpen.value = false; await navigateTo(to) }

defineShortcuts({
  meta_k: () => openSearch(),
})

async function logout() {
  await clear()
  await navigateTo('/login')
}
</script>

<template>
  <div class="min-h-screen bg-default">
    <div class="mx-auto grid max-w-[1680px] lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside class="border-b border-default bg-elevated/20 p-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div class="mb-6">
          <NuxtLink to="/admin" class="flex items-center gap-2 font-semibold text-highlighted">
            <AppMark />
            <span>Admin</span>
          </NuxtLink>
          <p class="mt-2 text-xs text-muted">{{ (user as any)?.name || (user as any)?.email }}</p>
        </div>

        <UButton block color="neutral" variant="outline" icon="i-lucide-search" class="mb-4 justify-start" @click="openSearch">
          <span class="flex-1 text-left">Search...</span>
          <UKbd value="meta" />
          <UKbd value="K" />
        </UButton>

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

    <UModal v-model:open="searchOpen" title="Search admin" :ui="{ content: 'sm:max-w-2xl' }">
      <template #body>
        <div class="space-y-3">
          <UInput v-model="searchQ" autofocus icon="i-lucide-search" placeholder="Search customers, pros, jobs, categories, locations..." size="lg" />
          <div v-if="searching" class="py-6 text-sm text-muted text-center">Searching...</div>
          <div v-else-if="searchQ.trim() && !searchResults.length" class="py-6 text-sm text-muted text-center">No results for “{{ searchQ }}”.</div>
          <ul v-else-if="searchResults.length" class="divide-y divide-default rounded-lg border border-default overflow-hidden">
            <li v-for="(r, i) in searchResults" :key="i">
              <button class="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-elevated/50" @click="goResult(r.to)">
                <div class="min-w-0">
                  <p class="text-sm font-medium text-highlighted truncate">{{ r.label }}</p>
                  <p class="text-xs text-muted truncate">{{ r.description }}</p>
                </div>
                <UBadge color="neutral" variant="subtle" size="xs" class="shrink-0">{{ r.type }}</UBadge>
              </button>
            </li>
          </ul>
          <p v-else class="text-xs text-muted">Type to search across customers, pros, jobs, categories, and locations.</p>
        </div>
      </template>
    </UModal>
  </div>
</template>
