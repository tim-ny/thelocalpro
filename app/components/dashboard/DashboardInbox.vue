<script setup lang="ts">
import type { DashboardMessage } from '../../../shared/types/dashboard'

withDefaults(defineProps<{ messages?: DashboardMessage[]; unreadCount?: number; pending?: boolean }>(), { messages: () => [], unreadCount: 0, pending: false })

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value))
}
</script>

<template>
  <section aria-labelledby="inbox-heading" class="min-w-0">
    <div class="flex items-center justify-between gap-3">
      <h2 id="inbox-heading" class="font-semibold tracking-tight text-highlighted">Inbox</h2>
      <UButton to="/inbox" icon="i-lucide-arrow-right" label="Open inbox" size="sm" color="neutral" variant="ghost" :aria-label="unreadCount ? `Open inbox, ${unreadCount} unread notifications` : 'Open inbox'"><template #trailing><UBadge v-if="unreadCount" color="primary" size="xs">{{ unreadCount }}</UBadge></template></UButton>
    </div>

    <div v-if="pending" class="mt-4 space-y-3"><USkeleton v-for="n in 3" :key="n" class="h-12 w-full" /></div>
    <UEmpty
      v-else-if="!messages?.length"
      icon="i-lucide-inbox"
      title="No messages yet"
      description="Verified pro + customer conversations will appear here."
      :actions="[{ label: 'Find a pro', to: '/find-pros' }]"
      class="mt-4"
    />
    <ul v-else class="mt-4 max-h-72 divide-y divide-default overflow-y-auto overscroll-contain">
      <li v-for="message in messages.slice(0, 5)" :key="message.id" class="py-3 first:pt-0 last:pb-0">
        <div class="flex items-start justify-between gap-3"><p class="line-clamp-2 text-sm leading-relaxed text-muted">{{ message.body }}</p><p class="shrink-0 text-xs text-muted">{{ formatDate(message.createdAt) }}</p></div>
      </li>
    </ul>
  </section>
</template>
