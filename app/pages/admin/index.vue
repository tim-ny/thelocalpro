<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
useSeoMeta({ title: 'Admin dashboard', robots: 'noindex, nofollow' })

const { data, pending, error } = await useFetch('/api/admin/stats')
const stats = computed(() => (data.value as any)?.stats || {})
const cards = computed(() => [
  { label: 'Customers', value: stats.value.customers ?? 0, icon: 'i-lucide-users', to: '/admin/customers' },
  { label: 'Pros', value: stats.value.pros ?? 0, icon: 'i-lucide-hammer', to: '/admin/pros' },
  { label: 'Businesses', value: stats.value.businesses ?? 0, icon: 'i-lucide-building-2', to: '/admin/pros' },
  { label: 'Jobs', value: stats.value.jobs ?? 0, icon: 'i-lucide-briefcase', to: '/admin/jobs' },
])
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-highlighted">Dashboard</h1>
      <p class="mt-1 text-sm text-muted">Overview of platform activity.</p>
    </div>

    <UAlert v-if="error" color="error" variant="subtle" title="Could not load admin stats" :description="error.message" />

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <UCard v-for="card in cards" :key="card.label" variant="outline">
        <NuxtLink :to="card.to" class="block">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-sm text-muted">{{ card.label }}</p>
              <p class="mt-2 text-2xl font-semibold text-highlighted">{{ pending ? '…' : card.value }}</p>
            </div>
            <div class="rounded-lg bg-primary/10 p-2 text-primary"><UIcon :name="card.icon" class="size-5" /></div>
          </div>
        </NuxtLink>
      </UCard>
    </div>

    <UCard variant="outline">
      <template #header><h2 class="font-semibold text-highlighted">Jobs by status</h2></template>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div v-for="status in ['active','quoted','in_progress','completed','cancelled']" :key="status" class="rounded-lg border border-default p-3">
          <p class="text-xs uppercase tracking-wide text-muted">{{ status.replace('_',' ') }}</p>
          <p class="mt-1 text-xl font-semibold text-highlighted">{{ (stats.jobsByStatus || {})[status] ?? 0 }}</p>
        </div>
      </div>
    </UCard>
  </div>
</template>
