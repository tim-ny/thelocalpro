<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'pro-onboarded' })
useSeoMeta({ title: 'Calendar', robots: 'noindex, follow' })

const { data, pending } = await useFetch<{ bookings: Array<{id:number; jobTitle:string; scheduledAt:string; status:string; note:string|null; otherName:string|null}> }>('/api/bookings/calendar')
const grouped = computed(() => {
  const map = new Map<string, any[]>()
  for (const b of (data.value?.bookings || [])) {
    const day = new Date(b.scheduledAt).toLocaleDateString(undefined, { weekday:'long', year:'numeric', month:'long', day:'numeric' })
    const arr = map.get(day) || []
    arr.push(b); map.set(day, arr)
  }
  return [...map.entries()]
})
function time(v:string){ return new Date(v).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) }
</script>
<template>
  <DashboardProDashboardShell v-slot="{ }" active-tab="in-progress">
    <UCard variant="outline">
      <template #header>
        <div class="flex items-center justify-between gap-3">
          <div><h2 class="font-semibold text-highlighted">Calendar</h2><p class="mt-1 text-xs text-muted">Your scheduled job bookings.</p></div>
          <UButton to="/pro/availability" size="xs" color="neutral" variant="outline" label="Availability" icon="i-lucide-clock" />
        </div>
      </template>
      <div v-if="pending" class="space-y-2"><USkeleton v-for="n in 3" :key="n" class="h-14 w-full" /></div>
      <UEmpty v-else-if="!grouped.length" icon="i-lucide-calendar" title="No bookings in this period" description="Confirmed and proposed bookings will show here." />
      <div v-else class="space-y-5">
        <div v-for="[day, items] in grouped" :key="day">
          <p class="text-sm font-medium text-highlighted mb-2">{{ day }}</p>
          <ul class="space-y-2">
            <li v-for="b in items" :key="b.id" class="flex items-center gap-3 rounded-lg border border-default p-3">
              <span class="text-sm font-medium text-muted w-16 shrink-0">{{ time(b.scheduledAt) }}</span>
              <div class="min-w-0 flex-1">
                <p class="text-sm font-medium text-highlighted truncate">{{ b.jobTitle }}</p>
                <p class="text-xs text-muted truncate">Customer: {{ b.otherName || '—' }}<span v-if="b.note"> · {{ b.note }}</span></p>
              </div>
              <UBadge size="xs" :color="b.status==='confirmed' ? 'success':'warning'" variant="subtle">{{ b.status }}</UBadge>
            </li>
          </ul>
        </div>
      </div>
    </UCard>
  </DashboardProDashboardShell>
</template>
