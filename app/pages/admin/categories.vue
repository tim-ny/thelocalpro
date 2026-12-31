<script setup lang="ts">
definePageMeta({ layout:'admin', middleware:'admin-auth' })
const { data, pending, refresh } = await useFetch('/api/admin/categories')
const rows = computed(()=>((data.value as any)?.categories||[]) as any[])
const form = reactive({ name:'', slug:'', sortOrder:0 })
const busy = ref<number|null>(null)
async function create(){ await $fetch('/api/admin/categories',{method:'POST',body:form}); form.name='';form.slug='';form.sortOrder=0; await refresh() }
async function save(r:any){ busy.value=r.id; try{ await $fetch(`/api/admin/categories/${r.id}`,{method:'PATCH',body:{name:r.name,slug:r.slug,sortOrder:r.sortOrder,isDisabled:r.isDisabled}}); await refresh()} finally{busy.value=null} }
async function toggle(r:any){ r.isDisabled=!r.isDisabled; await save(r) }
async function removeRow(id:number){ if(!confirm('Delete category?')) return; await $fetch(`/api/admin/categories/${id}`,{method:'DELETE'}); await refresh() }
</script>
<template>
  <div class="space-y-4">
    <div><h1 class="text-2xl font-bold text-highlighted">Categories</h1><p class="mt-1 text-sm text-muted">Manage work categories.</p></div>
    <UCard variant="outline"><div class="grid gap-3 sm:grid-cols-4"><UInput v-model="form.name" placeholder="Name" /><UInput v-model="form.slug" placeholder="slug" /><UInput v-model="form.sortOrder" type="number" placeholder="Sort" /><UButton label="Add category" @click="create" /></div></UCard>
    <UCard variant="outline">
      <div v-if="pending" class="space-y-2"><USkeleton v-for="n in 4" :key="n" class="h-10 w-full" /></div>
      <div v-else class="overflow-x-auto"><table class="min-w-full text-sm"><thead><tr class="border-b border-default text-left text-muted"><th class="p-2">Name</th><th class="p-2">Slug</th><th class="p-2">Sort</th><th class="p-2">Status</th><th class="p-2">Actions</th></tr></thead>
      <tbody><tr v-for="r in rows" :key="r.id" class="border-b border-default"><td class="p-2"><UInput v-model="r.name" size="sm"/></td><td class="p-2"><UInput v-model="r.slug" size="sm"/></td><td class="p-2 w-24"><UInput v-model="r.sortOrder" type="number" size="sm"/></td><td class="p-2"><UBadge :color="r.isDisabled?'error':'success'" variant="subtle" size="xs">{{r.isDisabled?'Disabled':'Active'}}</UBadge></td><td class="p-2"><div class="flex gap-2"><UButton size="xs" color="neutral" variant="outline" label="Save" :loading="busy===r.id" @click="save(r)"/><UButton size="xs" :color="r.isDisabled?'success':'warning'" variant="soft" :label="r.isDisabled?'Enable':'Disable'" @click="toggle(r)"/><UButton size="xs" color="error" variant="ghost" label="Delete" @click="removeRow(r.id)"/></div></td></tr></tbody></table></div>
    </UCard>
  </div>
</template>
