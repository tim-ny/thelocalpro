<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'pro-onboarded' })
useSeoMeta({ title: 'Inbox', robots: 'noindex, follow' })
</script>

<template>
  <DashboardProDashboardShell v-slot="{ recentMessages, pending, refresh }" active-tab="messages">
    <UCard variant="outline">
      <template #header><div class="flex items-center justify-between"><h2 class="font-semibold text-highlighted">Inbox</h2><UButton icon="i-lucide-refresh-cw" color="neutral" variant="ghost" size="sm" :loading="pending" @click="() => refresh()" /></div></template>
      <div v-if="pending" class="space-y-3"><USkeleton v-for="n in 4" :key="n" class="h-14 w-full" /></div>
      <UEmpty v-else-if="!recentMessages.length" icon="i-lucide-inbox" title="No messages yet" description="Customer messages and job conversations will appear here." />
      <ul v-else class="divide-y divide-default">
        <li v-for="m in recentMessages" :key="m.id" class="py-3">
          <p class="text-sm text-highlighted line-clamp-2">{{ m.body }}</p>
          <p class="mt-1 text-xs text-muted">{{ new Date(m.createdAt).toLocaleString() }}</p>
        </li>
      </ul>
    </UCard>
  </DashboardProDashboardShell>
</template>
