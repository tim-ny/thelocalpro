<script setup lang="ts">
const props = defineProps<{ role: 'customer' | 'pro' }>()
const { data, pending } = await useFetch<{ bookings: Array<{ id:number; jobId:number; jobTitle:string; scheduledAt:string; status:string; note:string|null; otherName:string|null }> }>('/api/bookings/upcoming')
function fmt(v: string) { return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(v)) }
</script>

<template>
  <UCard variant="outline">
    <template #header>
      <div>
        <h2 class="font-semibold text-highlighted">Upcoming schedule</h2>
        <p class="mt-1 text-xs text-muted">Proposed and confirmed bookings.</p>
      </div>
    </template>
    <div v-if="pending" class="space-y-2"><USkeleton v-for="n in 2" :key="n" class="h-12 w-full" /></div>
    <UEmpty v-else-if="!data?.bookings?.length" icon="i-lucide-calendar" title="No upcoming bookings" description="Scheduled jobs will appear here." />
    <ul v-else class="divide-y divide-default">
      <li v-for="b in data.bookings" :key="b.id" class="py-3">
        <div class="flex flex-wrap items-center gap-2">
          <p class="text-sm font-medium text-highlighted">{{ b.jobTitle }}</p>
          <UBadge size="xs" :color="b.status === 'confirmed' ? 'success' : 'warning'" variant="subtle">{{ b.status }}</UBadge>
          <span class="ml-auto text-xs text-muted">{{ fmt(b.scheduledAt) }}</span>
        </div>
        <p class="mt-1 text-xs text-muted">{{ props.role === 'pro' ? 'Customer' : 'Pro' }}: {{ b.otherName || '—' }}<span v-if="b.note"> · {{ b.note }}</span></p>
      </li>
    </ul>
  </UCard>
</template>
