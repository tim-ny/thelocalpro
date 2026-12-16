<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'pro-onboarded' })
useSeoMeta({ title: 'Inbox', robots: 'noindex, follow' })

type DemoMessage = { id: number; body: string; createdAt: string; senderName: string; jobTitle: string; unread?: boolean }

const demoNow = Date.now()
const demoIso = (minsAgo: number) => new Date(demoNow - minsAgo * 60 * 1000).toISOString()
const demoMessages: DemoMessage[] = [
  { id: -1, senderName: 'Demo Customer', jobTitle: 'Fix leaking kitchen sink and replace tap', body: 'Thanks Alex. Roughly how long would it take?', createdAt: demoIso(55), unread: false },
  { id: -2, senderName: 'Demo Customer', jobTitle: 'Fix leaking kitchen sink and replace tap', body: 'Also, can you confirm the quote includes parts?', createdAt: demoIso(18), unread: true },
  { id: -3, senderName: 'Demo Customer', jobTitle: 'Bathroom tile repair and resealing', body: 'Perfect. Please bring sealant and matching tiles if possible.', createdAt: demoIso(160), unread: false },
]

function displayMessages<T extends { id: number; body: string; createdAt: string }>(messages: T[] | undefined): (T | DemoMessage)[] {
  if (import.meta.dev && (!messages || messages.length === 0)) return demoMessages
  return messages ?? []
}
</script>

<template>
  <DashboardProDashboardShell v-slot="{ recentMessages, pending, refresh }" active-tab="messages">
    <UCard variant="outline">
      <template #header>
        <div class="flex items-center justify-between gap-3">
          <div>
            <h2 class="font-semibold text-highlighted">Inbox</h2>
            <p class="mt-1 text-xs text-muted">Recent customer messages about your jobs.</p>
          </div>
          <UButton icon="i-lucide-refresh-cw" color="neutral" variant="ghost" size="sm" :loading="pending" aria-label="Refresh inbox" @click="() => refresh()" />
        </div>
      </template>

      <div v-if="pending" class="space-y-3">
        <USkeleton v-for="n in 4" :key="n" class="h-14 w-full" />
      </div>

      <UEmpty
        v-else-if="!displayMessages(recentMessages).length"
        icon="i-lucide-inbox"
        title="No messages yet"
        description="Customer messages and job conversations will appear here."
      />

      <ul v-else class="divide-y divide-default">
        <li v-for="m in displayMessages(recentMessages)" :key="m.id" class="py-3 first:pt-0 last:pb-0">
          <div class="flex items-start gap-3">
            <UAvatar :alt="('senderName' in m && m.senderName) ? String(m.senderName) : 'Customer'" size="sm" class="mt-0.5 shrink-0" />
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p class="truncate text-sm font-medium text-highlighted">{{ ('senderName' in m && m.senderName) ? m.senderName : 'Customer message' }}</p>
                <UBadge v-if="'unread' in m && m.unread" size="xs" color="primary" variant="subtle">New</UBadge>
                <p class="ml-auto text-xs text-muted">{{ new Date(m.createdAt).toLocaleString() }}</p>
              </div>
              <p v-if="'jobTitle' in m && m.jobTitle" class="mt-0.5 truncate text-xs text-muted">{{ m.jobTitle }}</p>
              <p class="mt-1 text-sm text-highlighted/90 line-clamp-2 break-words">{{ m.body }}</p>
            </div>
          </div>
        </li>
      </ul>
    </UCard>
  </DashboardProDashboardShell>
</template>
