<script setup lang="ts">
import type { TableColumn } from '#ui/types'
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
useSeoMeta({ title: 'Admin - Customers', robots: 'noindex, nofollow' })

type Row = { id:number; name:string|null; email:string; location:string|null; postedJobs:number; isDisabled:boolean }

const q = ref('')
const { data, pending, refresh } = await useFetch('/api/admin/users', { key: 'admin-customers', query: computed(() => ({ role: 'customer', q: q.value || undefined })) })
const rows = computed(() => ((data.value as any)?.users || []) as Row[])
const notice = ref('')
const busy = ref<number | null>(null)
const page = ref(1)
const pageSize = 20
watch(q, () => { page.value = 1 })
const total = computed(() => rows.value.length)
const pagedRows = computed(() => rows.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const detail = ref<any>(null)
const detailOpen = ref(false)
const detailLoading = ref(false)

const createOpen = ref(false)
const form = reactive({ name: '', email: '', phone: '', location: '', password: '' })

async function createUser() { busy.value = -1; notice.value = ''; try { await $fetch('/api/admin/users', { method: 'POST', body: { ...form, role: 'customer' } }); createOpen.value = false; form.name=''; form.email=''; form.phone=''; form.location=''; form.password=''; await refresh() } catch (e:any) { notice.value = e?.data?.statusMessage || 'Could not create customer.' } finally { busy.value = null } }
async function toggleDisabled(user: Row) { busy.value = user.id; try { await $fetch(`/api/admin/users/${user.id}`, { method: 'PATCH', body: { isDisabled: !user.isDisabled } }); notice.value = user.isDisabled ? 'Customer enabled.' : 'Customer disabled.'; await refresh() } catch(e:any){ notice.value = e?.data?.statusMessage || 'Action failed.' } finally { busy.value = null } }
async function impersonate(user: Row) { busy.value = user.id; try { await $fetch('/api/admin/impersonate/start', { method: 'POST', body: { userId: user.id } }); window.location.href = '/active-jobs' } catch(e:any){ notice.value = e?.data?.statusMessage || 'Could not impersonate.'; busy.value = null } }
async function openDetail(id:number){ detailOpen.value=true; detailLoading.value=true; try { detail.value = await $fetch(`/api/admin/users/${id}/detail`) } finally { detailLoading.value=false } }

function actions(user: Row) {
  return [[
    { label: 'View details', icon: 'i-lucide-eye', onSelect: () => openDetail(user.id) },
    { label: user.isDisabled ? 'Enable' : 'Disable', icon: user.isDisabled ? 'i-lucide-check-circle' : 'i-lucide-ban', onSelect: () => toggleDisabled(user) },
    { label: 'Impersonate', icon: 'i-lucide-user-round-search', onSelect: () => impersonate(user) },
  ]]
}

const columns: TableColumn<Row>[] = [
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'location', header: 'Location' },
  { accessorKey: 'postedJobs', header: 'Jobs posted' },
  { id: 'status', header: 'Status' },
  { id: 'actions', header: '' },
]
</script>

<template>
  <div class="space-y-4">
    <div class="sticky top-0 z-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-default/95 backdrop-blur border-b border-default">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div><h1 class="text-2xl font-bold text-highlighted">Customers</h1><p class="mt-1 text-sm text-muted">Manage customer accounts, jobs, and impersonation.</p></div>
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <UInput v-model="q" icon="i-lucide-search" placeholder="Search customers..." class="w-full sm:w-72" />
          <UButton label="Create" icon="i-lucide-plus" @click="createOpen = !createOpen" />
        </div>
      </div>
    </div>
    <UAlert v-if="notice" color="neutral" variant="subtle" :title="notice" />
    <UCard v-if="createOpen" variant="outline">
      <div class="grid gap-3 sm:grid-cols-2">
        <UFormField label="Name"><UInput v-model="form.name" /></UFormField>
        <UFormField label="Email"><UInput v-model="form.email" type="email" /></UFormField>
        <UFormField label="Phone"><UInput v-model="form.phone" /></UFormField>
        <UFormField label="Location"><UInput v-model="form.location" /></UFormField>
        <UFormField label="Password"><UInput v-model="form.password" type="password" /></UFormField>
      </div>
      <div class="mt-4"><UButton label="Create" :loading="busy===-1" @click="createUser" /></div>
    </UCard>

    <UCard variant="outline" :ui="{ body: 'p-0 sm:p-0' }">
      <UTable :data="pagedRows" :columns="columns" :loading="pending" :empty="'No customers found.'" :ui="{ td: 'p-2 text-xs', th: 'p-2 text-xs bg-elevated/40', tbody: 'divide-y divide-default [&>tr:nth-child(even)]:bg-muted/20 [&>tr:nth-child(odd)]:bg-default' }">
        <template #name-cell="{ row }">
          <span class="font-medium text-highlighted">{{ row.original.name || '—' }}</span>
        </template>
        <template #location-cell="{ row }">
          <span class="text-muted">{{ row.original.location || '—' }}</span>
        </template>
        <template #status-cell="{ row }">
          <UBadge :color="row.original.isDisabled ? 'error' : 'success'" variant="subtle" size="xs">{{ row.original.isDisabled ? 'Disabled' : 'Active' }}</UBadge>
        </template>
        <template #actions-cell="{ row }">
          <UDropdownMenu :items="actions(row.original)">
            <UButton color="neutral" variant="ghost" icon="i-lucide-ellipsis" :loading="busy===row.original.id" />
          </UDropdownMenu>
        </template>
      </UTable>
      <div class="flex items-center justify-between gap-3 border-t border-default px-4 py-3">
        <p class="text-xs text-muted">{{ total }} customer(s)</p>
        <UPagination v-model:page="page" :items-per-page="pageSize" :total="total" />
      </div>
    </UCard>

    <UModal v-model:open="detailOpen" title="Customer details">
      <template #body>
        <div v-if="detailLoading" class="space-y-2"><USkeleton class="h-6 w-full" /><USkeleton class="h-24 w-full" /></div>
        <div v-else-if="detail" class="space-y-4">
          <div class="text-sm">
            <p class="font-medium text-highlighted">{{ detail.user.name }} <span class="text-muted font-normal">({{ detail.user.email }})</span></p>
            <p class="text-muted">{{ detail.user.location || 'No location' }}</p>
          </div>
          <div>
            <p class="mb-2 text-sm font-medium text-highlighted">Posted jobs ({{ detail.postedJobs?.length || 0 }})</p>
            <div v-if="!detail.postedJobs?.length" class="text-sm text-muted">No jobs posted.</div>
            <div v-else class="max-h-72 overflow-auto rounded border border-default">
              <table class="min-w-full text-xs"><thead><tr class="border-b border-default text-left text-muted"><th class="p-2">Title</th><th class="p-2">Status</th><th class="p-2">Location</th></tr></thead>
                <tbody><tr v-for="j in detail.postedJobs" :key="j.id" class="border-b border-default"><td class="p-2">{{ j.title }}</td><td class="p-2">{{ j.status }}</td><td class="p-2 text-muted">{{ j.location }}</td></tr></tbody>
              </table>
            </div>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
