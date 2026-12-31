<script setup lang="ts">
import type { TableColumn } from '#ui/types'
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
useSeoMeta({ title: 'Admin - Jobs', robots: 'noindex, nofollow' })

type Row = { id:number; title:string; status:string; location:string|null; category:string|null; customerName:string|null; customerEmail:string|null; isDisabled:boolean; assignedPro?: { proName:string|null; proEmail:string; businessName:string|null } | null }
const q = ref('')
const { data, pending, refresh } = await useFetch('/api/admin/jobs', { key:'admin-jobs', query: computed(() => ({ q: q.value || undefined })) })
const rows = computed(() => ((data.value as any)?.jobs || []) as Row[])
const busy = ref<number | null>(null)

async function save(job: any) { busy.value = job.id; try { await $fetch(`/api/admin/jobs/${job.id}`, { method: 'PATCH', body: { title: job.title, status: job.status, location: job.location, category: job.category, isDisabled: job.isDisabled } }); await refresh() } finally { busy.value = null } }
async function toggle(job:any){ job.isDisabled=!job.isDisabled; await save(job) }
async function removeJob(id:number){ if(!confirm('Delete this job?')) return; busy.value=id; try{ await $fetch(`/api/admin/jobs/${id}`,{method:'DELETE'}); await refresh() } finally { busy.value=null } }

function statusColor(status: string) {
  if (status === 'completed') return 'success' as const
  if (status === 'cancelled') return 'error' as const
  if (status === 'in_progress') return 'primary' as const
  if (status === 'quoted') return 'warning' as const
  return 'neutral' as const
}
function statusLabel(status: string) {
  return status.replace('_', ' ')
}

function actions(job: Row) {
  return [[
    { label: job.isDisabled ? 'Enable' : 'Disable', icon: job.isDisabled ? 'i-lucide-check-circle' : 'i-lucide-ban', onSelect: () => toggle(job) },
    { label: 'Delete', icon: 'i-lucide-trash-2', color: 'error' as const, onSelect: () => removeJob(job.id) },
  ]]
}

const columns: TableColumn<Row>[] = [
  { accessorKey: 'title', header: 'Title' },
  { accessorKey: 'customerName', header: 'Posted by' },
  { id: 'assignedPro', header: 'Assigned pro' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'location', header: 'Location' },
  { id: 'state', header: 'State' },
  { id: 'actions', header: '' },
]
</script>
<template>
  <div class="space-y-4">
    <div><h1 class="text-2xl font-bold text-highlighted">Jobs</h1><p class="mt-1 text-sm text-muted">Manage jobs posted on the platform.</p></div>
    <UCard variant="outline" :ui="{ body: 'p-0 sm:p-0' }">
      <div class="border-b border-default p-4"><UInput v-model="q" icon="i-lucide-search" placeholder="Search jobs..." class="max-w-sm" /></div>
      <UTable :data="rows" :columns="columns" :loading="pending" :empty="'No jobs found.'" :ui="{ td: 'p-2 text-xs', th: 'p-2 text-xs' }">
        <template #title-cell="{ row }"><span class="font-medium text-highlighted line-clamp-1">{{ row.original.title }}</span></template>
        <template #customerName-cell="{ row }">
          <div class="min-w-0 leading-tight">
            <p class="text-xs font-medium text-highlighted truncate max-w-[180px]">{{ row.original.customerName || '—' }}</p>
            <p class="text-[11px] text-muted truncate max-w-[180px]">{{ row.original.customerEmail || '' }}</p>
          </div>
        </template>
        <template #assignedPro-cell="{ row }">
          <div v-if="row.original.assignedPro" class="min-w-0 leading-tight">
            <p class="text-xs font-medium text-highlighted truncate max-w-[180px]">{{ row.original.assignedPro.businessName || row.original.assignedPro.proName || '—' }}</p>
            <p class="text-[11px] text-muted truncate max-w-[180px]">{{ row.original.assignedPro.proEmail }}</p>
          </div>
          <span v-else class="text-[11px] text-muted">Unassigned</span>
        </template>
        <template #status-cell="{ row }"><UBadge :color="statusColor(row.original.status)" variant="subtle" size="xs" class="capitalize">{{ statusLabel(row.original.status) }}</UBadge></template>
        <template #state-cell="{ row }"><UBadge :color="row.original.isDisabled ? 'error' : 'success'" variant="subtle" size="xs">{{ row.original.isDisabled ? 'Disabled' : 'Active' }}</UBadge></template>
        <template #actions-cell="{ row }">
          <UDropdownMenu :items="actions(row.original)">
            <UButton color="neutral" variant="ghost" icon="i-lucide-ellipsis" :loading="busy===row.original.id" />
          </UDropdownMenu>
        </template>
      </UTable>
    </UCard>
  </div>
</template>
