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
      <UTable :data="rows" :columns="columns" :loading="pending" :empty="'No jobs found.'">
        <template #title-cell="{ row }"><span class="font-medium text-highlighted">{{ row.original.title }}</span></template>
        <template #customerName-cell="{ row }">
          <div class="min-w-0">
            <p class="text-sm text-highlighted truncate">{{ row.original.customerName || '—' }}</p>
            <p class="text-xs text-muted truncate">{{ row.original.customerEmail || '' }}</p>
          </div>
        </template>
        <template #assignedPro-cell="{ row }">
          <div v-if="row.original.assignedPro" class="min-w-0">
            <p class="text-sm text-highlighted truncate">{{ row.original.assignedPro.businessName || row.original.assignedPro.proName || '—' }}</p>
            <p class="text-xs text-muted truncate">{{ row.original.assignedPro.proEmail }}</p>
          </div>
          <span v-else class="text-xs text-muted">—</span>
        </template>
        <template #status-cell="{ row }"><UBadge color="neutral" variant="subtle" size="xs">{{ row.original.status }}</UBadge></template>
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
