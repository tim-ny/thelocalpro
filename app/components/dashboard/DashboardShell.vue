<script setup lang="ts">
import type { DashboardResponse } from '../../../shared/types/dashboard'

type DashboardTab = 'active' | 'quoted' | 'in-progress' | 'messages' | 'settings'

const props = defineProps<{ activeTab: DashboardTab }>()
const { open: openPostJobModal } = usePostJobModal()

const tabs = [
  { label: 'Active jobs', value: 'active', to: '/active-jobs', icon: 'i-lucide-circle-dot' },
  { label: 'Quoted jobs', value: 'quoted', to: '/quoted-jobs', icon: 'i-lucide-badge-dollar-sign' },
  { label: 'Job history', value: 'in-progress', to: '/job-history', icon: 'i-lucide-clipboard-list' },
  { label: 'Inbox', value: 'messages', to: '/inbox', icon: 'i-lucide-inbox' },
  { label: 'Settings', value: 'settings', to: '/settings', icon: 'i-lucide-settings' },
]

const requestFetch = useRequestFetch()
const { data, pending, error, refresh } = await useAsyncData<DashboardResponse>('customer-dashboard', () => requestFetch('/api/dashboard'))
const { user } = useUserSession()
const { data: notifData, refresh: refreshNotifs } = await useFetch<{ unread: number }>('/api/notifications/unread-count', { key: 'notifications-unread', default: () => ({ unread: 0 }) })
const unreadNotifs = computed(() => notifData.value?.unread ?? 0)

const profile = computed(() => data.value?.profile)
const firstName = computed(() => profile.value?.name?.trim().split(/\s+/)[0] || 'there')
const displayName = computed(() => profile.value?.name || profile.value?.email || user.value?.email || 'Your account')
const memberSince = computed(() => profile.value?.memberSince ? new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(new Date(profile.value.memberSince)) : 'Recently')
const activeJobs = computed(() => data.value?.activeJobs ?? [])
const quotedJobs = computed(() => data.value?.quotedJobs ?? [])
const inProgressJobs = computed(() => data.value?.inProgressJobs ?? [])
const cancelledJobs = computed(() => data.value?.cancelledJobs ?? [])
const allJobs = computed(() => data.value?.allJobs ?? [])
const recentMessages = computed(() => data.value?.recentMessages ?? [])
const stats = computed(() => data.value?.stats ?? { active: 0, quoted: 0, inProgress: 0, unreadMessages: 0 })

async function goTab(value: string | number) {
  const destination = tabs.find(tab => tab.value === value)?.to
  if (destination) await navigateTo(destination)
}
</script>

<template>
  <UContainer class="mx-auto max-w-5xl px-4 py-5 sm:px-6 md:py-7">
    <!-- Compact customer details + profile picture with subtle right-side patterns. -->
    <UCard class="mb-3 hidden overflow-hidden shadow-sm md:block" variant="outline" :ui="{ body: 'p-3 sm:p-4' }">
      <div class="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div class="min-w-0">
          <p class="text-[11px] text-muted">Welcome back, {{ firstName }}</p>
          <h1 class="mt-0.5 truncate text-lg font-semibold tracking-tight text-highlighted sm:text-xl">{{ displayName }}</h1>
          <p class="mt-0.5 truncate text-xs text-muted">{{ profile?.email || user?.email }} · Member since {{ memberSince }}</p>
          <div class="mt-2 flex items-center gap-2">
            <UButton label="Post a job" icon="i-lucide-file-text" size="xs" @click="openPostJobModal" />
            <UButton to="/notifications" color="neutral" variant="outline" size="xs" class="relative" aria-label="Notifications" @click="refreshNotifs()">
              <UIcon name="i-lucide-bell" class="size-4" />
              <span class="ml-1">Notifications</span>
              <span v-if="unreadNotifs" class="ml-1 inline-flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-inverted">
                {{ unreadNotifs > 9 ? '9+' : unreadNotifs }}
              </span>
            </UButton>
          </div>
        </div>
        <div class="relative flex size-16 shrink-0 items-center justify-end overflow-hidden rounded-md sm:size-18">
          <!-- Subtle dot + wave patterns; no external artwork. -->
          <svg aria-hidden="true" class="pointer-events-none absolute inset-0 size-full text-primary opacity-15" preserveAspectRatio="none">
            <defs>
              <pattern id="profile-dots" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="currentColor" /></pattern>
              <pattern id="profile-wave" width="24" height="12" patternUnits="userSpaceOnUse"><path d="M0 6Q6 2 12 6T24 6" fill="none" stroke="currentColor" stroke-width=".7" /></pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#profile-dots)" />
            <rect width="100%" height="100%" fill="url(#profile-wave)" opacity=".55" />
          </svg>
          <UAvatar :src="profile?.avatar || undefined" :alt="displayName" size="md" class="relative z-10 shadow-sm" />
        </div>
      </div>
    </UCard>

    <UAlert v-if="error" title="Couldn’t load your dashboard" :description="error.message" color="error" variant="subtle" class="mb-4" :ui="{ title:'text-sm font-medium text-highlighted', description:'text-sm opacity-100 text-highlighted', icon:'shrink-0 size-5 text-error' }"><template #actions><UButton label="Retry" size="sm" @click="() => refresh()" /></template></UAlert>

    <!-- Desktop horizontal tab section. Every tab has its own route + deep-link URL. -->
    <UTabs :model-value="props.activeTab" :items="tabs" :content="false" class="mb-3 hidden overflow-x-auto lg:block" @update:model-value="goTab" />

    <!-- Mobile primary action. Keep it above bottom navbar + clear of content. Hidden on inbox to avoid covering the composer. -->
    <UButton v-if="props.activeTab !== 'messages'" icon="i-lucide-plus" label="Post a job" size="sm" class="fixed bottom-[calc(4.75rem+max(0.35rem,env(safe-area-inset-bottom)))] right-4 z-50 shadow-lg lg:hidden" @click="openPostJobModal" />

    <!-- Mobile bottom navbar. -->
    <nav class="fixed inset-x-0 bottom-0 z-50 border-t border-default bg-default/95 px-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1 backdrop-blur lg:hidden" aria-label="Mobile dashboard primary navigation"><ul class="grid grid-cols-4"><li v-for="item in tabs.filter(item => item.value !== 'settings')" :key="item.value"><NuxtLink :to="item.to" class="flex w-full flex-col items-center gap-1 rounded-md px-1 py-2 text-[11px] font-medium" :class="props.activeTab === item.value ? 'text-primary' : 'text-muted'" :aria-current="props.activeTab === item.value ? 'page' : undefined"><UIcon :name="item.icon" class="size-5" /><span>{{ item.value === 'active' ? 'Active' : item.value === 'quoted' ? 'Quoted' : item.value === 'in-progress' ? 'History' : 'Inbox' }}</span></NuxtLink></li></ul></nav>

    <div class="min-h-72 pb-32 lg:pb-0"><slot :profile="profile" :stats="stats" :pending="pending" :refresh="refresh" :active-jobs="activeJobs" :quoted-jobs="quotedJobs" :in-progress-jobs="inProgressJobs" :cancelled-jobs="cancelledJobs" :all-jobs="allJobs" :recent-messages="recentMessages" /></div>
  </UContainer>
</template>
