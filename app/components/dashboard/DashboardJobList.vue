<script setup lang="ts">
import type { DashboardJob } from '../../../shared/types/dashboard'

const props = withDefaults(defineProps<{ jobs?: DashboardJob[]; pending?: boolean; title: string; description: string; emptyDescription: string; emptyIcon?: string; actionTo?: string; actionLabel?: string }>(), {
  jobs: () => [],
  pending: false,
  emptyIcon: 'i-lucide-inbox',
  actionTo: '/post-job',
  actionLabel: 'Post a job',
})

function formatMoney(cents: number | null): string { return cents === null ? '' : `$${(cents / 100).toFixed(0)}` }
function budget(job: DashboardJob): string {
  if (job.budgetMinCents === null && job.budgetMaxCents === null) return 'Budget flexible'
  if (job.budgetMinCents !== null && job.budgetMaxCents !== null) return `${formatMoney(job.budgetMinCents)}–${formatMoney(job.budgetMaxCents)}`
  return formatMoney(job.budgetMinCents ?? job.budgetMaxCents) || 'Budget flexible'
}
function formatDate(value: string): string { return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value)) }
</script>

<template>
  <UCard>
    <div class="flex items-start justify-between gap-4">
      <div><h2 class="text-lg font-semibold tracking-tight text-highlighted">{{ props.title }}</h2><p class="mt-1 text-sm text-muted">{{ props.description }}</p></div>
    </div>

    <div v-if="props.pending" class="mt-5 space-y-3"><USkeleton v-for="n in 3" :key="n" class="h-20 w-full" /></div>
    <UEmpty v-else-if="!props.jobs?.length" :icon="props.emptyIcon" :title="`No ${props.title.toLowerCase()} yet`" :description="props.emptyDescription" :actions="[{ label: props.actionLabel, to: props.actionTo }]" class="mt-5" />
    <ul v-else class="mt-5 divide-y divide-default">
      <li v-for="job in props.jobs" :key="job.id" class="py-4 first:pt-0 last:pb-0">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div class="min-w-0">
            <p class="font-medium text-highlighted">{{ job.title }}</p>
            <p class="mt-1 text-sm text-muted">{{ job.location || 'Location to confirm' }}<span v-if="job.categorySlug"> · {{ job.categorySlug }}</span></p>
          </div>
          <div class="shrink-0 text-left sm:text-right"><p class="text-sm font-medium text-highlighted">{{ budget(job) }}</p><p class="text-xs text-muted">Updated {{ formatDate(job.updatedAt) }}</p></div>
        </div>
      </li>
    </ul>
  </UCard>
</template>
