<script setup lang="ts">
definePageMeta({ layout:'admin', middleware:'admin-auth' })
const q = ref('')
const { data, pending, refresh } = await useFetch('/api/admin/locations', { key:'admin-locations' })
const rows = computed(()=>((data.value as any)?.locations||[]) as any[])
const filtered = computed(() => { const n=q.value.trim().toLowerCase(); if(!n) return rows.value; return rows.value.filter((r:any)=>`${r.name} ${r.town} ${r.postcode||''} ${r.region||''}`.toLowerCase().includes(n)) })
const page = ref(1)
const pageSize = 25
watch(q, () => { page.value = 1 })
const total = computed(() => filtered.value.length)
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const form = reactive({ name:'', town:'', country:'GB', region:'', latitude:'', longitude:'', postcode:'' })
const busy = ref<number|null>(null)
async function create(){ await $fetch('/api/admin/locations',{method:'POST',body:form}); Object.assign(form,{name:'',town:'',country:'GB',region:'',latitude:'',longitude:'',postcode:''}); await refresh() }
async function save(r:any){ busy.value=r.id; try{ await $fetch(`/api/admin/locations/${r.id}`,{method:'PATCH',body:{name:r.name,town:r.town,country:r.country,region:r.region,latitude:r.latitude,longitude:r.longitude,postcode:r.postcode,isDisabled:r.isDisabled}}); await refresh()} finally{busy.value=null} }
async function toggle(r:any){ r.isDisabled=!r.isDisabled; await save(r) }
async function removeRow(id:number){ if(!confirm('Delete location?')) return; await $fetch(`/api/admin/locations/${id}`,{method:'DELETE'}); await refresh() }
</script>
<template>
  <div class="space-y-4">
    <div class="sticky top-0 z-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-default/95 backdrop-blur border-b border-default">
      <div class="flex flex-wrap items-end justify-between gap-3"><div><h1 class="text-2xl font-bold text-highlighted">Locations</h1><p class="mt-1 text-sm text-muted">Manage service locations.</p></div><UInput v-model="q" icon="i-lucide-search" placeholder="Search locations..." class="w-full sm:w-72" /></div>
    </div>
    <UCard variant="outline"><div class="grid gap-3 sm:grid-cols-4"><UInput v-model="form.name" placeholder="Name" /><UInput v-model="form.town" placeholder="Town" /><UInput v-model="form.region" placeholder="Region" /><UInput v-model="form.postcode" placeholder="Postcode" /><UInput v-model="form.latitude" placeholder="Latitude" /><UInput v-model="form.longitude" placeholder="Longitude" /><UInput v-model="form.country" placeholder="Country" /><UButton label="Add location" @click="create" /></div></UCard>
    <UCard variant="outline">
      <div v-if="pending" class="space-y-2"><USkeleton v-for="n in 4" :key="n" class="h-10 w-full" /></div>
      <div v-else-if="!paged.length" class="py-8 text-center text-sm text-muted">No locations found.</div>
      <div v-else class="overflow-x-auto"><table class="min-w-full text-xs"><thead><tr class="border-b border-default bg-elevated/40 text-left text-muted"><th class="p-2">Name</th><th class="p-2">Town</th><th class="p-2">Postcode</th><th class="p-2">Status</th><th class="p-2">Actions</th></tr></thead>
      <tbody class="divide-y divide-default"><tr v-for="(r,i) in paged" :key="r.id" :class="i % 2 === 0 ? 'bg-default' : 'bg-muted/20'"><td class="p-2"><UInput v-model="r.name" size="xs"/></td><td class="p-2"><UInput v-model="r.town" size="xs"/></td><td class="p-2"><UInput v-model="r.postcode" size="xs"/></td><td class="p-2"><UBadge :color="r.isDisabled?'error':'success'" variant="subtle" size="xs">{{r.isDisabled?'Disabled':'Active'}}</UBadge></td><td class="p-2"><div class="flex gap-1"><UButton size="xs" color="neutral" variant="ghost" label="Save" :loading="busy===r.id" @click="save(r)"/><UButton size="xs" :color="r.isDisabled?'success':'warning'" variant="ghost" :label="r.isDisabled?'Enable':'Disable'" @click="toggle(r)"/><UButton size="xs" color="error" variant="ghost" label="Delete" @click="removeRow(r.id)"/></div></td></tr></tbody></table></div>
      <div class="flex items-center justify-between gap-3 border-t border-default px-4 py-3">
        <p class="text-xs text-muted">{{ total }} location(s)</p>
        <UPagination v-model:page="page" :items-per-page="pageSize" :total="total" />
      </div>
    </UCard>
  </div>
</template>
