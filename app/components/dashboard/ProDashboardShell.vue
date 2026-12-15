<script setup lang="ts">
type ProTab = 'jobs' | 'quoted' | 'in-progress' | 'messages' | 'settings'
type ProDashboardResponse = {
  business: { name: string; logo: string | null; location: string | null; category: string | null }
  owner: { name: string | null; email: string }
  eligibleJobs: any[]
  quotedJobs: any[]
  inProgressJobs: any[]
  recentMessages: any[]
  stats: { eligible: number; quoted: number; inProgress: number; unreadMessages: number }
}

const props = defineProps<{ activeTab: ProTab }>()
const tabs = [
  { label: 'Jobs to quote', value: 'jobs', to: '/pro/jobs', icon: 'i-lucide-briefcase' },
  { label: 'Quoted', value: 'quoted', to: '/pro/quoted', icon: 'i-lucide-badge-dollar-sign' },
  { label: 'In progress', value: 'in-progress', to: '/pro/in-progress', icon: 'i-lucide-hammer' },
  { label: 'Inbox', value: 'messages', to: '/pro/inbox', icon: 'i-lucide-inbox' },
  { label: 'Settings', value: 'settings', to: '/pro/settings', icon: 'i-lucide-settings' },
]

const requestFetch = useRequestFetch()
const { data, status, error, refresh } = useAsyncData<ProDashboardResponse>('pro-dashboard', () => requestFetch('/api/pro/dashboard'), { lazy: true, default: () => (useNuxtData<ProDashboardResponse>('pro-dashboard').data.value ?? null) as any })
const pending = computed(() => status.value === 'pending' && !data.value)
const { user } = useUserSession()

const business = computed(() => data.value?.business)
const owner = computed(() => data.value?.owner)
const displayName = computed(() => business.value?.name || owner.value?.name || user.value?.email || 'Business')
const eligibleJobs = computed(() => data.value?.eligibleJobs ?? [])
const quotedJobs = computed(() => data.value?.quotedJobs ?? [])
const inProgressJobs = computed(() => data.value?.inProgressJobs ?? [])
const recentMessages = computed(() => data.value?.recentMessages ?? [])
const stats = computed(() => data.value?.stats ?? { eligible: 0, quoted: 0, inProgress: 0, unreadMessages: 0 })

async function goTab(value: string | number) {
  const destination = tabs.find(tab => tab.value === value)?.to
  if (destination) await navigateTo(destination)
}
</script>

<template>
  <UContainer class="mx-auto max-w-5xl px-4 py-5 sm:px-6 md:py-7">
    <UCard class="mb-3 hidden overflow-hidden shadow-sm md:block" variant="outline" :ui="{ body: 'p-3 sm:p-4' }">
      <div class="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div class="min-w-0">
          <p class="text-[11px] text-muted">Service provider workspace</p>
          <h1 class="mt-0.5 truncate text-lg font-semibold tracking-tight text-highlighted sm:text-xl">{{ displayName }}</h1>
          <p class="mt-0.5 truncate text-xs text-muted">{{ business?.category || 'Business' }}<span v-if="business?.location"> · {{ business.location }}</span></p>
        </div>
        <div class="relative flex size-16 shrink-0 items-center justify-end overflow-hidden rounded-md sm:size-18">
          <svg aria-hidden="true" class="pointer-events-none absolute inset-0 size-full text-primary opacity-15" preserveAspectRatio="none">
            <defs>
              <pattern id="pro-profile-dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="currentColor" /></pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#pro-profile-dots)" />
          </svg>
          <UAvatar :src="business?.logo || undefined" :alt="displayName" size="md" class="relative z-10 shadow-sm" />
        </div>
      </div>
    </UCard>

    <UAlert v-if="error" title="Couldn’t load your dashboard" :description="error.message" color="error" variant="subtle" class="mb-4"><template #actions><UButton label="Retry" size="sm" @click="() => refresh()" /></template></UAlert>

    <UTabs :model-value="props.activeTab" :items="tabs" :content="false" class="mb-3 hidden overflow-x-auto lg:block" @update:model-value="goTab" />

    <nav class="fixed inset-x-0 bottom-0 z-50 border-t border-default bg-default/95 px-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1 backdrop-blur lg:hidden" aria-label="Mobile pro dashboard navigation">
      <ul class="grid grid-cols-4">
        <li v-for="item in tabs.filter(item => item.value !== 'settings')" :key="item.value">
          <NuxtLink :to="item.to" class="flex w-full flex-col items-center gap-1 rounded-md px-1 py-2 text-[11px] font-medium" :class="props.activeTab === item.value ? 'text-primary' : 'text-muted'" :aria-current="props.activeTab === item.value ? 'page' : undefined">
            <UIcon :name="item.icon" class="size-5" />
            <span>{{ item.value === 'jobs' ? 'Jobs' : item.value === 'quoted' ? 'Quoted' : item.value === 'in-progress' ? 'Work' : 'Inbox' }}</span>
          </NuxtLink>
        </li>
      </ul>
    </nav>

    <div class="min-h-72 pb-24 lg:pb-0">
      <slot :business="business" :owner="owner" :stats="stats" :pending="pending" :refresh="refresh" :eligible-jobs="eligibleJobs" :quoted-jobs="quotedJobs" :in-progress-jobs="inProgressJobs" :recent-messages="recentMessages" />
    </div>
  </UContainer>
</template>
