<script setup lang="ts">
import type { TableColumn } from '#ui/types'
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
useSeoMeta({ title: 'Admin - Reviews', robots: 'noindex, nofollow' })

type Row = { id:number; type:string; jobId:number; rating:number; comment:string|null; createdAt:string; reviewerName:string|null; reviewerEmail:string; subjectName:string|null; subjectEmail:string|null; jobTitle:string|null }

const q = ref('')
const { data, pending, refresh } = await useFetch('/api/admin/reviews', { key: 'admin-reviews', query: computed(() => ({ q: q.value || undefined })) })
const rows = computed(() => ((data.value as any)?.reviews || []) as Row[])
const busy = ref<string | null>(null)
const page = ref(1)
const pageSize = 20
watch(q, () => { page.value = 1 })
const total = computed(() => rows.value.length)
const pagedRows = computed(() => rows.value.slice((page.value - 1) * pageSize, page.value * pageSize))

async function takeDown(row: Row) {
  if (!confirm('Take down this review? This cannot be undone.')) return
  busy.value = `${row.type}-${row.id}`
  try {
    await $fetch(`/api/admin/reviews/${row.type}/${row.id}`, { method: 'DELETE' })
    await refresh()
  } finally { busy.value = null }
}

function actions(row: Row) {
  return [[
    { label: 'Take down review', icon: 'i-lucide-trash-2', color: 'error' as const, onSelect: () => takeDown(row) },
  ]]
}

const columns: TableColumn<Row>[] = [
  { id: 'type', header: 'Type' },
  { id: 'reviewer', header: 'Reviewer' },
  { id: 'subject', header: 'About' },
  { accessorKey: 'rating', header: 'Rating' },
  { accessorKey: 'comment', header: 'Comment' },
  { accessorKey: 'jobTitle', header: 'Job' },
  { id: 'actions', header: '' },
]
</script>

<template>
  <div class="space-y-4">
    <div class="sticky top-0 z-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-default/95 backdrop-blur border-b border-default">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold text-highlighted">Reviews</h1>
          <p class="mt-1 text-sm text-muted">View all reviews. Admins can take reviews down but cannot edit them.</p>
        </div>
        <UInput v-model="q" icon="i-lucide-search" placeholder="Search reviews..." class="w-full sm:w-72" />
      </div>
    </div>

    <UCard variant="outline" :ui="{ body: 'p-0 sm:p-0' }">
      <UTable :data="pagedRows" :columns="columns" :loading="pending" :empty="'No reviews found.'" :ui="{ td: 'p-2 text-xs align-top', th: 'p-2 text-xs bg-elevated/40', tbody: 'divide-y divide-default [&>tr:nth-child(even)]:bg-muted/20 [&>tr:nth-child(odd)]:bg-default' }">
        <template #type-cell="{ row }">
          <UBadge :color="row.original.type === 'pro_review' ? 'primary' : 'warning'" variant="subtle" size="xs">
            {{ row.original.type === 'pro_review' ? 'Customer → Pro' : 'Pro → Customer' }}
          </UBadge>
        </template>
        <template #reviewer-cell="{ row }">
          <div class="min-w-0 leading-tight">
            <p class="text-xs font-medium text-highlighted truncate max-w-[180px]">{{ row.original.reviewerName || '—' }}</p>
            <p class="text-[11px] text-muted truncate max-w-[180px]">{{ row.original.reviewerEmail }}</p>
          </div>
        </template>
        <template #subject-cell="{ row }">
          <div class="min-w-0 leading-tight">
            <p class="text-xs font-medium text-highlighted truncate max-w-[180px]">{{ row.original.subjectName || '—' }}</p>
            <p class="text-[11px] text-muted truncate max-w-[180px]">{{ row.original.subjectEmail || '' }}</p>
          </div>
        </template>
        <template #rating-cell="{ row }">
          <span class="font-medium text-highlighted">{{ row.original.rating }}★</span>
        </template>
        <template #comment-cell="{ row }">
          <p class="max-w-[320px] whitespace-normal text-xs text-muted line-clamp-3">{{ row.original.comment || '—' }}</p>
        </template>
        <template #jobTitle-cell="{ row }">
          <span class="text-xs text-muted line-clamp-2 max-w-[180px]">{{ row.original.jobTitle || `Job #${row.original.jobId}` }}</span>
        </template>
        <template #actions-cell="{ row }">
          <UDropdownMenu :items="actions(row.original)">
            <UButton color="neutral" variant="ghost" icon="i-lucide-ellipsis" :loading="busy === `${row.original.type}-${row.original.id}`" />
          </UDropdownMenu>
        </template>
      </UTable>
      <div class="flex items-center justify-between gap-3 border-t border-default px-4 py-3">
        <p class="text-xs text-muted">{{ total }} review(s)</p>
        <UPagination v-model:page="page" :items-per-page="pageSize" :total="total" />
      </div>
    </UCard>
  </div>
</template>
