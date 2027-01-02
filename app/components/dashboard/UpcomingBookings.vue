<script setup lang="ts">
const props = withDefaults(defineProps<{ role: 'customer' | 'pro'; calendar?: boolean }>(), { calendar: false })
const { data, pending } = await useFetch<{ bookings: Array<{ id:number; jobId:number; jobTitle:string; scheduledAt:string; status:string; note:string|null; otherName:string|null }> }>('/api/bookings/upcoming')
function fmt(v: string) { return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(v)) }
function dayKey(v: string) { const d = new Date(v); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` }

const month = ref(new Date())
const monthLabel = computed(() => new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(month.value))
const days = computed(() => {
  const first = new Date(month.value.getFullYear(), month.value.getMonth(), 1)
  const start = new Date(first); start.setDate(first.getDate() - ((first.getDay() + 6) % 7)) // Monday start
  return Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d })
})
function bookingsForDay(d: Date) {
  const k = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
  return (data.value?.bookings || []).filter(b => dayKey(b.scheduledAt) === k)
}
function prevMonth() { month.value = new Date(month.value.getFullYear(), month.value.getMonth() - 1, 1) }
function nextMonth() { month.value = new Date(month.value.getFullYear(), month.value.getMonth() + 1, 1) }
function isSameMonth(d: Date) { return d.getMonth() === month.value.getMonth() }
function isToday(d: Date) { const t=new Date(); return d.getFullYear()===t.getFullYear() && d.getMonth()===t.getMonth() && d.getDate()===t.getDate() }
</script>

<template>
  <UCard variant="outline">
    <template #header>
      <div class="flex items-center justify-between gap-3">
        <div>
          <h2 class="font-semibold text-highlighted">{{ calendar ? 'Schedule calendar' : 'Upcoming schedule' }}</h2>
          <p class="mt-1 text-xs text-muted">{{ calendar ? 'Scheduled jobs shown on the calendar.' : 'Proposed and confirmed bookings.' }}</p>
        </div>
        <div v-if="calendar" class="flex items-center gap-2">
          <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-chevron-left" @click="prevMonth" />
          <span class="text-sm font-medium text-highlighted min-w-32 text-center">{{ monthLabel }}</span>
          <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-chevron-right" @click="nextMonth" />
        </div>
      </div>
    </template>
    <div v-if="pending" class="space-y-2"><USkeleton v-for="n in 3" :key="n" class="h-12 w-full" /></div>
    <template v-else-if="calendar">
      <div class="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-default bg-border/60 text-xs" style="background-color: var(--ui-border);">
        <div v-for="d in ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']" :key="d" class="bg-elevated p-2 text-center font-medium text-muted">{{ d }}</div>
        <div v-for="d in days" :key="d.toISOString()" class="min-h-24 p-1.5" :class="!isSameMonth(d) ? 'bg-muted/20' : 'bg-default'">
          <div class="flex items-center justify-between">
            <span class="inline-flex size-6 items-center justify-center rounded-full text-[11px]" :class="isToday(d) ? 'bg-primary text-white' : 'text-muted'">{{ d.getDate() }}</span>
          </div>
          <div class="mt-1 space-y-1">
            <div v-for="b in bookingsForDay(d).slice(0,2)" :key="b.id" class="rounded px-1.5 py-1 text-[10px] leading-tight" :class="b.status === 'confirmed' ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'">
              <p class="font-medium truncate">{{ b.jobTitle }}</p>
              <p class="truncate opacity-80">{{ new Date(b.scheduledAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) }}</p>
            </div>
            <p v-if="bookingsForDay(d).length > 2" class="text-[10px] text-muted px-1">+{{ bookingsForDay(d).length - 2 }} more</p>
          </div>
        </div>
      </div>
      <div class="mt-4 space-y-2">
        <p class="text-xs font-medium text-muted uppercase tracking-wide">Upcoming scheduled jobs</p>
        <UEmpty v-if="!data?.bookings?.length" icon="i-lucide-calendar" title="No upcoming bookings" description="Scheduled jobs will appear here." />
        <ul v-else class="divide-y divide-default">
          <li v-for="b in data.bookings" :key="b.id" class="py-2">
            <div class="flex flex-wrap items-center gap-2">
              <UBadge size="xs" color="neutral" variant="subtle">Scheduled</UBadge>
              <p class="text-sm font-medium text-highlighted">{{ b.jobTitle }}</p>
              <UBadge size="xs" :color="b.status === 'confirmed' ? 'success' : 'warning'" variant="subtle">{{ b.status }}</UBadge>
              <span class="ml-auto text-xs text-muted">{{ fmt(b.scheduledAt) }}</span>
            </div>
            <p class="mt-1 text-xs text-muted">{{ props.role === 'pro' ? 'Customer' : 'Pro' }}: {{ b.otherName || '—' }}<span v-if="b.note"> · {{ b.note }}</span></p>
          </li>
        </ul>
      </div>
    </template>
    <template v-else>
      <UEmpty v-if="!data?.bookings?.length" icon="i-lucide-calendar" title="No upcoming bookings" description="Scheduled jobs will appear here." />
      <ul v-else class="divide-y divide-default">
        <li v-for="b in data.bookings" :key="b.id" class="py-3">
          <div class="flex flex-wrap items-center gap-2">
            <UBadge size="xs" color="neutral" variant="subtle">Scheduled</UBadge>
            <p class="text-sm font-medium text-highlighted">{{ b.jobTitle }}</p>
            <UBadge size="xs" :color="b.status === 'confirmed' ? 'success' : 'warning'" variant="subtle">{{ b.status }}</UBadge>
            <span class="ml-auto text-xs text-muted">{{ fmt(b.scheduledAt) }}</span>
          </div>
          <p class="mt-1 text-xs text-muted">{{ props.role === 'pro' ? 'Customer' : 'Pro' }}: {{ b.otherName || '—' }}<span v-if="b.note"> · {{ b.note }}</span></p>
        </li>
      </ul>
    </template>
  </UCard>
</template>
