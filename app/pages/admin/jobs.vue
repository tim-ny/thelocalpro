<script setup lang="ts">
import type { TableColumn } from '#ui/types'
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
useSeoMeta({ title: 'Admin - Jobs', robots: 'noindex, nofollow' })

type Row = { id:number; title:string; status:string; location:string|null; category:string|null; customerName:string|null; customerEmail:string|null; isDisabled:boolean; assignedPro?: { proName:string|null; proEmail:string; businessName:string|null } | null }
const q = ref('')
const { data, pending, refresh } = await useFetch('/api/admin/jobs', { key:'admin-jobs', query: computed(() => ({ q: q.value || undefined })) })
const rows = computed(() => ((data.value as any)?.jobs || []) as Row[])
const busy = ref<number | null>(null)
const page = ref(1)
const pageSize = 20
watch(q, () => { page.value = 1 })
const total = computed(() => rows.value.length)
const pagedRows = computed(() => rows.value.slice((page.value - 1) * pageSize, page.value * pageSize))

const confirmAction = ref<{ kind: 'toggle' | 'delete'; job: Row } | null>(null)

async function save(job: any) { busy.value = job.id; try { await $fetch(`/api/admin/jobs/${job.id}`, { method: 'PATCH', body: { title: job.title, status: job.status, location: job.location, category: job.category, isDisabled: job.isDisabled } }); await refresh() } finally { busy.value = null } }
async function runConfirmedAction() {
  const action = confirmAction.value
  if (!action) return
  if (action.kind === 'toggle') {
    const job = action.job
    job.isDisabled = !job.isDisabled
    confirmAction.value = null
    await save(job)
    return
  }
  busy.value = action.job.id
  try {
    await $fetch(`/api/admin/jobs/${action.job.id}`, { method: 'DELETE' })
    confirmAction.value = null
    await refresh()
  } finally { busy.value = null }
}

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
    { label: job.isDisabled ? 'Enable' : 'Disable', icon: job.isDisabled ? 'i-lucide-check-circle' : 'i-lucide-ban', onSelect: () => { confirmAction.value = { kind: 'toggle', job } } },
    { label: 'Delete', icon: 'i-lucide-trash-2', color: 'error' as const, onSelect: () => { confirmAction.value = { kind: 'delete', job } } },
  ]]
}

const columns: TableColumn<Row>[] = [
  { accessorKey: 'title', header: 'Title' },
  { accessorKey: 'customerName', header: 'Posted by' },
  { id: 'assignedPro', header: 'Assigned pro' },
  { accessorKey: 'status', header: 'Job status' },
  { accessorKey: 'location', header: 'Location' },
  { id: 'state', header: 'Visibility' },
  { id: 'actions', header: '' },
]
</script>
<template>
  <div class="space-y-4">
    <div class="sticky top-0 z-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-default/95 backdrop-blur border-b border-default">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div><h1 class="text-2xl font-bold text-highlighted">Jobs</h1><p class="mt-1 text-sm text-muted">Manage jobs posted on the platform.</p></div>
        <UInput v-model="q" icon="i-lucide-search" placeholder="Search jobs..." class="w-full sm:w-72" />
      </div>
    </div>
    <UCard variant="outline" :ui="{ body: 'p-0 sm:p-0' }">
      <UTable :data="pagedRows" :columns="columns" :loading="pending" :empty="'No jobs found.'" :ui="{ td: 'p-2 text-xs', th: 'p-2 text-xs bg-elevated/40', tbody: 'divide-y divide-default [&>tr:nth-child(even)]:bg-muted/20 [&>tr:nth-child(odd)]:bg-default' }">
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
        <template #state-cell="{ row }"><UBadge :color="row.original.isDisabled ? 'error' : 'success'" variant="subtle" size="xs">{{ row.original.isDisabled ? 'Disabled' : 'Enabled' }}</UBadge></template>
        <template #actions-cell="{ row }">
          <UDropdownMenu :items="actions(row.original)">
            <UButton color="neutral" variant="ghost" icon="i-lucide-ellipsis" :loading="busy===row.original.id" />
          </UDropdownMenu>
        </template>
      </UTable>
      <div class="flex items-center justify-between gap-3 border-t border-default px-4 py-3">
        <p class="text-xs text-muted">{{ total }} job(s)</p>
        <UPagination v-model:page="page" :items-per-page="pageSize" :total="total" />
      </div>
    </UCard>

    <UModal :open="!!confirmAction" :title="confirmAction?.kind === 'delete' ? 'Delete job post?' : (confirmAction?.job.isDisabled ? 'Enable job post?' : 'Disable job post?')" @update:open="(v:boolean) => { if (!v) confirmAction = null }">
      <template #body>
        <div class="space-y-3">
          <p class="text-sm text-muted">
            <template v-if="confirmAction?.kind === 'delete'">This will permanently delete the selected job post. This action cannot be undone.</template>
            <template v-else-if="confirmAction?.job.isDisabled">This will make the job post visible/usable again according to normal rules.</template>
            <template v-else>Disabling this job post will hide it from customers and pros and prevent further actions on it.</template>
          </p>
          <div class="flex justify-end gap-2">
            <UButton label="Cancel" color="neutral" variant="ghost" @click="confirmAction = null" />
            <UButton :label="confirmAction?.kind === 'delete' ? 'Delete job' : (confirmAction?.job.isDisabled ? 'Enable job' : 'Disable job')" :color="confirmAction?.kind === 'delete' || !confirmAction?.job.isDisabled ? 'error' : 'primary'" :loading="busy !== null" @click="runConfirmedAction" />
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
