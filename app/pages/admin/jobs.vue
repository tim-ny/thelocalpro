<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
useSeoMeta({ title: 'Admin - Jobs', robots: 'noindex, nofollow' })

const q = ref('')
const { data, pending, refresh } = await useFetch('/api/admin/jobs', { key:'admin-jobs', query: computed(() => ({ q: q.value || undefined })) })
const rows = computed(() => ((data.value as any)?.jobs || []) as any[])
const busy = ref<number | null>(null)

async function save(job: any) {
  busy.value = job.id
  try { await $fetch(`/api/admin/jobs/${job.id}`, { method: 'PATCH', body: { title: job.title, status: job.status, location: job.location, category: job.category, isDisabled: job.isDisabled } }); await refresh() }
  finally { busy.value = null }
}
async function toggle(job:any){ job.isDisabled=!job.isDisabled; await save(job) }
async function removeJob(id:number){ if(!confirm('Delete this job?')) return; busy.value=id; try{ await $fetch(`/api/admin/jobs/${id}`,{method:'DELETE'}); await refresh() } finally { busy.value=null } }
</script>
<template>
  <div class="space-y-4">
    <div><h1 class="text-2xl font-bold text-highlighted">Jobs</h1><p class="mt-1 text-sm text-muted">Manage jobs posted on the platform.</p></div>
    <UCard variant="outline">
      <div class="mb-4"><UInput v-model="q" icon="i-lucide-search" placeholder="Search jobs..." class="max-w-sm" /></div>
      <div v-if="pending" class="space-y-2"><USkeleton v-for="n in 5" :key="n" class="h-10 w-full" /></div>
      <div v-else class="overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead><tr class="border-b border-default text-left text-muted"><th class="p-2">Title</th><th class="p-2">Customer</th><th class="p-2">Status</th><th class="p-2">Location</th><th class="p-2">Actions</th></tr></thead>
          <tbody>
            <tr v-for="job in rows" :key="job.id" class="border-b border-default align-top">
              <td class="p-2 min-w-56"><UInput v-model="job.title" size="sm" /></td>
              <td class="p-2 text-muted">{{ job.customerName || job.customerEmail }}</td>
              <td class="p-2">
                <USelect v-model="job.status" :items="['active','quoted','in_progress','completed','cancelled'].map(s=>({label:s,value:s}))" value-key="value" label-key="label" size="sm" />
              </td>
              <td class="p-2 min-w-40"><UInput v-model="job.location" size="sm" /></td>
              <td class="p-2">
                <div class="flex flex-wrap gap-2">
                  <UBadge v-if="job.isDisabled" color="error" variant="subtle" size="xs">Disabled</UBadge>
                  <UButton size="xs" color="neutral" variant="outline" label="Save" :loading="busy===job.id" @click="save(job)" />
                  <UButton size="xs" :color="job.isDisabled ? 'success' : 'warning'" variant="soft" :label="job.isDisabled ? 'Enable' : 'Disable'" :loading="busy===job.id" @click="toggle(job)" />
                  <UButton size="xs" color="error" variant="ghost" label="Delete" :loading="busy===job.id" @click="removeJob(job.id)" />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </UCard>
  </div>
</template>
