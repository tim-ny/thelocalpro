<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
useSeoMeta({ title: 'Admin - Pros', robots: 'noindex, nofollow' })

const q = ref('')
const { data, pending, refresh } = await useFetch('/api/admin/users', { key: 'admin-pros', query: computed(() => ({ role: 'business', q: q.value || undefined })) })
const rows = computed(() => ((data.value as any)?.users || []) as any[])
const notice = ref('')
const busy = ref<number | null>(null)
const detail = ref<any>(null)
const detailOpen = ref(false)
const detailLoading = ref(false)

const createOpen = ref(false)
const form = reactive({ name: '', email: '', phone: '', location: '', password: '' })

async function createUser() { busy.value = -1; notice.value = ''; try { await $fetch('/api/admin/users', { method: 'POST', body: { ...form, role: 'business' } }); createOpen.value = false; form.name=''; form.email=''; form.phone=''; form.location=''; form.password=''; await refresh() } catch (e:any) { notice.value = e?.data?.statusMessage || 'Could not create pro.' } finally { busy.value = null } }
async function toggleDisabled(user: any) { busy.value = user.id; try { await $fetch(`/api/admin/users/${user.id}`, { method: 'PATCH', body: { isDisabled: !user.isDisabled } }); await refresh() } finally { busy.value = null } }
async function impersonate(user: any) { busy.value = user.id; try { await $fetch('/api/admin/impersonate/start', { method: 'POST', body: { userId: user.id } }); await navigateTo('/pro/jobs') } finally { busy.value = null } }
async function saveName(user: any) { busy.value = user.id; try { await $fetch(`/api/admin/users/${user.id}`, { method: 'PATCH', body: { name: user.name, phone: user.phone, location: user.location } }); notice.value = 'Saved.'; await refresh() } finally { busy.value = null } }
async function openDetail(id:number){ detailOpen.value=true; detailLoading.value=true; try { detail.value = await $fetch(`/api/admin/users/${id}/detail`) } finally { detailLoading.value=false } }
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div><h1 class="text-2xl font-bold text-highlighted">Pros</h1><p class="mt-1 text-sm text-muted">Manage pros, quoted/worked jobs, and impersonation.</p></div>
      <UButton label="Create pro" icon="i-lucide-plus" @click="createOpen = !createOpen" />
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

    <UCard variant="outline">
      <div class="mb-4 flex items-center gap-3"><UInput v-model="q" icon="i-lucide-search" placeholder="Search pros..." class="max-w-sm" /><span class="text-xs text-muted">{{ rows.length }} result(s)</span></div>
      <div v-if="pending" class="space-y-2"><USkeleton v-for="n in 5" :key="n" class="h-10 w-full" /></div>
      <div v-else-if="!rows.length" class="py-8 text-center text-sm text-muted">No pros found.</div>
      <div v-else class="overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead><tr class="border-b border-default text-left text-muted"><th class="p-2">Name</th><th class="p-2">Business</th><th class="p-2">Email</th><th class="p-2">Quoted</th><th class="p-2">Won</th><th class="p-2">Status</th><th class="p-2">Actions</th></tr></thead>
          <tbody>
            <tr v-for="user in rows" :key="user.id" class="border-b border-default align-top">
              <td class="p-2"><UInput v-model="user.name" size="sm" /></td>
              <td class="p-2 text-muted">{{ user.businessName || '—' }}</td>
              <td class="p-2 text-muted">{{ user.email }}</td>
              <td class="p-2 text-muted">{{ user.quotedJobs ?? 0 }}</td>
              <td class="p-2 text-muted">{{ user.jobsWon ?? 0 }}</td>
              <td class="p-2"><UBadge :color="user.isDisabled ? 'error' : 'success'" variant="subtle" size="xs">{{ user.isDisabled ? 'Disabled' : 'Active' }}</UBadge></td>
              <td class="p-2">
                <div class="flex flex-wrap gap-2">
                  <UButton size="xs" color="neutral" variant="outline" label="View" @click="openDetail(user.id)" />
                  <UButton size="xs" color="neutral" variant="outline" label="Save" :loading="busy===user.id" @click="saveName(user)" />
                  <UButton size="xs" :color="user.isDisabled ? 'success' : 'warning'" variant="soft" :label="user.isDisabled ? 'Enable' : 'Disable'" :loading="busy===user.id" @click="toggleDisabled(user)" />
                  <UButton size="xs" color="primary" variant="soft" label="Impersonate" :loading="busy===user.id" @click="impersonate(user)" />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </UCard>

    <UModal v-model:open="detailOpen" title="Pro details">
      <template #body>
        <div v-if="detailLoading" class="space-y-2"><USkeleton class="h-6 w-full" /><USkeleton class="h-24 w-full" /></div>
        <div v-else-if="detail" class="space-y-4">
          <div class="text-sm">
            <p class="font-medium text-highlighted">{{ detail.user.name }} <span class="text-muted font-normal">({{ detail.user.email }})</span></p>
            <p class="text-muted">{{ detail.business?.businessName || 'No business profile' }} <span v-if="detail.business?.location">· {{ detail.business.location }}</span></p>
          </div>
          <div>
            <p class="mb-2 text-sm font-medium text-highlighted">Quoted / worked jobs ({{ detail.quotes?.length || 0 }})</p>
            <div v-if="!detail.quotes?.length" class="text-sm text-muted">No quotes yet.</div>
            <div v-else class="max-h-72 overflow-auto rounded border border-default">
              <table class="min-w-full text-xs"><thead><tr class="border-b border-default text-left text-muted"><th class="p-2">Job</th><th class="p-2">Quote</th><th class="p-2">Job status</th><th class="p-2">Amount</th></tr></thead>
                <tbody><tr v-for="q in detail.quotes" :key="q.quoteId" class="border-b border-default"><td class="p-2">{{ q.jobTitle }}</td><td class="p-2">{{ q.quoteStatus }}</td><td class="p-2">{{ q.jobStatus }}</td><td class="p-2">{{ q.amount ? '$'+(q.amount/100).toFixed(2) : '—' }}</td></tr></tbody>
              </table>
            </div>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
