<script setup lang="ts">
import type {
  DashboardJob,
  DashboardJobStatus,
} from '../../shared/types/dashboard'

definePageMeta({ layout: 'dashboard', middleware: 'customer-auth' })
useSeoMeta({ title: 'Job history', robots: 'noindex, follow' })

type HistoryStatus = Exclude<DashboardJobStatus, 'active' | 'quoted'>
type StatusFilter = 'all' | HistoryStatus

const selectedStatus = ref<StatusFilter>('all')
const statusOptions: Array<{ label: string; value: StatusFilter }> = [
  { label: 'All', value: 'all' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
]

function historyJobs(jobs: DashboardJob[] | undefined): DashboardJob[] {
  return (jobs ?? []).filter(
    (job) => job.status !== 'active' && job.status !== 'quoted',
  )
}

function filteredJobs(jobs: DashboardJob[] | undefined): DashboardJob[] {
  const list = historyJobs(jobs)
  if (selectedStatus.value === 'all') return list
  return list.filter((job) => job.status === selectedStatus.value)
}

function countFor(
  jobs: DashboardJob[] | undefined,
  status: StatusFilter,
): number {
  const list = historyJobs(jobs)
  if (status === 'all') return list.length
  return list.filter((job) => job.status === status).length
}
</script>

<template>
  <DashboardShell v-slot="{ allJobs, pending }" active-tab="in-progress">
    <div class="space-y-4">
      <DashboardUpcomingBookings role="customer" />
      <div class="flex flex-wrap gap-2" aria-label="Filter jobs by status">
        <UButton
          v-for="option in statusOptions"
          :key="option.value"
          :label="`${option.label} (${countFor(allJobs, option.value)})`"
          size="xs"
          :color="selectedStatus === option.value ? 'primary' : 'neutral'"
          :variant="selectedStatus === option.value ? 'soft' : 'outline'"
          @click="selectedStatus = option.value"
        />
      </div>

      <DashboardJobList
        title="Job history"
        :jobs="filteredJobs(allJobs)"
        :pending="pending"
        allow-complete
        allow-review
        status-action-scope="customer"
        :empty-description="
          selectedStatus === 'all'
            ? 'Jobs that are in progress, completed, or cancelled will appear here. Active and quoted jobs stay in their own tabs.'
            : `No ${statusOptions.find((o) => o.value === selectedStatus)?.label.toLowerCase()} jobs found.`
        "
        empty-icon="i-lucide-clipboard-list"
        action-label="Post a job"
        action-to="/post-job"
      />
    </div>
  </DashboardShell>
</template>
