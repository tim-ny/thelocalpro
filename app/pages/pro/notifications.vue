<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'pro-onboarded' })
useSeoMeta({ title: 'Notifications', robots: 'noindex, follow' })

type NotificationItem = { id: number; type: string; title: string; body: string | null; href: string | null; readAt: string | null; createdAt: string }
const { data, pending, refresh } = await useFetch<{ notifications: NotificationItem[] }>('/api/notifications')

async function markRead(id?: number) {
  await $fetch('/api/notifications/read', { method: 'POST', body: { id } })
  await refresh()
  await refreshNuxtData('notifications-unread')
  await refreshNuxtData('pro-notifications-unread')
}
</script>

<template>
  <DashboardProDashboardShell v-slot="{ }" active-tab="jobs">
    <UCard variant="outline">
      <template #header>
        <div class="flex items-center justify-between gap-3">
          <div>
            <h2 class="font-semibold text-highlighted">Notifications</h2>
            <p class="mt-1 text-xs text-muted">Updates about quotes, jobs, and activity.</p>
          </div>
          <UButton size="xs" color="neutral" variant="outline" label="Mark all read" @click="markRead()" />
        </div>
      </template>
      <div v-if="pending" class="space-y-3"><USkeleton v-for="n in 4" :key="n" class="h-14 w-full" /></div>
      <UEmpty v-else-if="!data?.notifications?.length" icon="i-lucide-bell" title="No notifications yet" description="You’ll see updates here when something happens." />
      <ul v-else class="divide-y divide-default">
        <li v-for="n in data.notifications" :key="n.id" class="flex items-start gap-3 py-3">
          <span class="mt-1 size-2 shrink-0 rounded-full" :class="n.readAt ? 'bg-muted' : 'bg-primary'" />
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-sm font-medium text-highlighted">{{ n.title }}</p>
              <p class="ml-auto text-xs text-muted">{{ new Date(n.createdAt).toLocaleString() }}</p>
            </div>
            <p v-if="n.body" class="mt-1 text-sm text-muted">{{ n.body }}</p>
            <div class="mt-2 flex gap-2">
              <UButton v-if="n.href" :to="n.href" size="xs" color="neutral" variant="ghost" label="Open" @click="markRead(n.id)" />
              <UButton v-if="!n.readAt" size="xs" color="neutral" variant="ghost" label="Mark read" @click="markRead(n.id)" />
            </div>
          </div>
        </li>
      </ul>
    </UCard>
  </DashboardProDashboardShell>
</template>
