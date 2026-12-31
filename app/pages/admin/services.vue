<script setup lang="ts">
definePageMeta({ layout:'admin', middleware:'admin-auth' })
const { data, pending, refresh } = await useFetch('/api/admin/services')
const rows = computed(()=>((data.value as any)?.services||[]) as any[])
const form = reactive({ categoryId:'', name:'', slug:'', sortOrder:0 })
const busy = ref<number|null>(null)
async function create(){ await $fetch('/api/admin/services',{method:'POST',body:{...form, categoryId:Number(form.categoryId)}}); form.categoryId='';form.name='';form.slug='';form.sortOrder=0; await refresh() }
async function save(r:any){ busy.value=r.id; try{ await $fetch(`/api/admin/services/${r.id}`,{method:'PATCH',body:{categoryId:Number(r.categoryId),name:r.name,slug:r.slug,sortOrder:r.sortOrder,isDisabled:r.isDisabled}}); await refresh()} finally{busy.value=null} }
async function toggle(r:any){ r.isDisabled=!r.isDisabled; await save(r) }
async function removeRow(id:number){ if(!confirm('Delete service?')) return; await $fetch(`/api/admin/services/${id}`,{method:'DELETE'}); await refresh() }
</script>
<template>
  <div class="space-y-4">
    <div><h1 class="text-2xl font-bold text-highlighted">Services</h1><p class="mt-1 text-sm text-muted">Manage services/specializations.</p></div>
    <UCard variant="outline"><div class="grid gap-3 sm:grid-cols-5"><UInput v-model="form.categoryId" placeholder="Category ID" /><UInput v-model="form.name" placeholder="Name" /><UInput v-model="form.slug" placeholder="slug" /><UInput v-model="form.sortOrder" type="number" placeholder="Sort" /><UButton label="Add service" @click="create" /></div></UCard>
    <UCard variant="outline">
      <div v-if="pending" class="space-y-2"><USkeleton v-for="n in 4" :key="n" class="h-10 w-full" /></div>
      <div v-else class="overflow-x-auto"><table class="min-w-full text-sm"><thead><tr class="border-b border-default text-left text-muted"><th class="p-2">Cat ID</th><th class="p-2">Name</th><th class="p-2">Slug</th><th class="p-2">Status</th><th class="p-2">Actions</th></tr></thead>
      <tbody><tr v-for="r in rows" :key="r.id" class="border-b border-default"><td class="p-2 w-24"><UInput v-model="r.categoryId" size="sm"/></td><td class="p-2"><UInput v-model="r.name" size="sm"/></td><td class="p-2"><UInput v-model="r.slug" size="sm"/></td><td class="p-2"><UBadge :color="r.isDisabled?'error':'success'" variant="subtle" size="xs">{{r.isDisabled?'Disabled':'Active'}}</UBadge></td><td class="p-2"><div class="flex gap-2"><UButton size="xs" color="neutral" variant="outline" label="Save" :loading="busy===r.id" @click="save(r)"/><UButton size="xs" :color="r.isDisabled?'success':'warning'" variant="soft" :label="r.isDisabled?'Enable':'Disable'" @click="toggle(r)"/><UButton size="xs" color="error" variant="ghost" label="Delete" @click="removeRow(r.id)"/></div></td></tr></tbody></table></div>
    </UCard>
  </div>
</template>
