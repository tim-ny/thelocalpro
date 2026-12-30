<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'customer-auth' })
useSeoMeta({ title: 'Saved pros', robots: 'noindex, follow' })

type SavedPro = { id: number; businessId: number; name: string; location: string | null; logo: string | null; createdAt: string }
const { data, pending, refresh } = await useFetch<{ saved: SavedPro[] }>('/api/saved')

async function remove(businessId: number) {
  await $fetch('/api/saved/toggle', { method: 'POST', body: { businessId } })
  await refresh()
  await refreshNuxtData('notifications-unread')
}
</script>

<template>
  <DashboardShell v-slot="{ }" active-tab="active">
    <UCard variant="outline">
      <template #header>
        <div>
          <h2 class="font-semibold text-highlighted">Saved pros</h2>
          <p class="mt-1 text-xs text-muted">Businesses you’ve saved for quick access and rehire.</p>
        </div>
      </template>
      <div v-if="pending" class="space-y-3"><USkeleton v-for="n in 3" :key="n" class="h-16 w-full" /></div>
      <UEmpty v-else-if="!data?.saved?.length" icon="i-lucide-heart" title="No saved pros yet" description="Save businesses you like so you can find them again quickly.">
        <template #actions><UButton to="/find-pros" label="Find pros" /></template>
      </UEmpty>
      <ul v-else class="divide-y divide-default">
        <li v-for="item in data.saved" :key="item.id" class="flex flex-wrap items-center gap-3 py-3">
          <UAvatar :src="item.logo || undefined" :alt="item.name" size="sm" />
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-highlighted">{{ item.name }}</p>
            <p class="truncate text-xs text-muted">{{ item.location || 'Location not set' }}</p>
          </div>
          <div class="flex items-center gap-2">
            <UButton :to="`/pros/${item.businessId}`" size="xs" color="neutral" variant="outline" label="View profile" />
            <UButton to="/post-job" size="xs" color="primary" variant="soft" label="Post a job" />
            <UButton size="xs" color="neutral" variant="ghost" label="Remove" @click="remove(item.businessId)" />
          </div>
        </li>
      </ul>
    </UCard>
  </DashboardShell>
</template>
