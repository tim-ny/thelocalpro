<script setup lang="ts">
definePageMeta({ layout:'admin', middleware:'admin-auth' })
useSeoMeta({ title: 'Admin - Categories', robots: 'noindex, nofollow' })
const { data, pending, refresh } = await useFetch('/api/admin/categories')
const rows = computed(()=>((data.value as any)?.categories||[]) as any[])
const form = reactive({ name:'', slug:'', sortOrder:0 })
const svcForm = reactive<Record<number, { name:string; slug:string; sortOrder:number }>>({})
const busy = ref<string|number|null>(null)

function svc(id:number){ if(!svcForm[id]) svcForm[id] = { name:'', slug:'', sortOrder:0 }; return svcForm[id] }
async function create(){ busy.value='cat'; try{ await $fetch('/api/admin/categories',{method:'POST',body:form}); form.name='';form.slug='';form.sortOrder=0; await refresh() } finally{busy.value=null} }
async function save(r:any){ busy.value=r.id; try{ await $fetch(`/api/admin/categories/${r.id}`,{method:'PATCH',body:{name:r.name,slug:r.slug,sortOrder:r.sortOrder,isDisabled:r.isDisabled}}); await refresh()} finally{busy.value=null} }
async function toggle(r:any){ r.isDisabled=!r.isDisabled; await save(r) }
async function removeRow(id:number){ if(!confirm('Delete category?')) return; await $fetch(`/api/admin/categories/${id}`,{method:'DELETE'}); await refresh() }

async function createService(categoryId:number){ const f=svc(categoryId); busy.value=`svc-${categoryId}`; try{ await $fetch('/api/admin/services',{method:'POST',body:{categoryId,name:f.name,slug:f.slug,sortOrder:f.sortOrder}}); f.name='';f.slug='';f.sortOrder=0; await refresh() } finally{busy.value=null} }
async function saveService(s:any){ busy.value=`s-${s.id}`; try{ await $fetch(`/api/admin/services/${s.id}`,{method:'PATCH',body:{name:s.name,slug:s.slug,sortOrder:s.sortOrder,isDisabled:s.isDisabled}}); await refresh()} finally{busy.value=null} }
async function toggleService(s:any){ s.isDisabled=!s.isDisabled; await saveService(s) }
async function removeService(id:number){ if(!confirm('Delete specialization?')) return; await $fetch(`/api/admin/services/${id}`,{method:'DELETE'}); await refresh() }
</script>
<template>
  <div class="space-y-4">
    <div><h1 class="text-2xl font-bold text-highlighted">Categories & specializations</h1><p class="mt-1 text-sm text-muted">Manage categories and the specializations shown when posting jobs. Disabled items are hidden from job posting.</p></div>
    <UCard variant="outline">
      <div class="grid gap-3 sm:grid-cols-4">
        <UInput v-model="form.name" placeholder="Category name" />
        <UInput v-model="form.slug" placeholder="slug" />
        <UInput v-model="form.sortOrder" type="number" placeholder="Sort" />
        <UButton label="Add category" :loading="busy==='cat'" @click="create" />
      </div>
    </UCard>

    <div v-if="pending" class="space-y-2"><USkeleton v-for="n in 4" :key="n" class="h-16 w-full" /></div>
    <UCard v-for="r in rows" :key="r.id" variant="outline">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="grid flex-1 gap-2 sm:grid-cols-4">
          <UInput v-model="r.name" size="sm" placeholder="Name" />
          <UInput v-model="r.slug" size="sm" placeholder="slug" />
          <UInput v-model="r.sortOrder" type="number" size="sm" placeholder="Sort" />
          <div class="flex items-center gap-2">
            <UBadge :color="r.isDisabled?'error':'success'" variant="subtle" size="xs">{{r.isDisabled?'Disabled':'Active'}}</UBadge>
            <UButton size="xs" color="neutral" variant="outline" label="Save" :loading="busy===r.id" @click="save(r)"/>
            <UButton size="xs" :color="r.isDisabled?'success':'warning'" variant="soft" :label="r.isDisabled?'Enable':'Disable'" @click="toggle(r)"/>
            <UButton size="xs" color="error" variant="ghost" label="Delete" @click="removeRow(r.id)"/>
          </div>
        </div>
      </div>

      <div class="mt-4 border-t border-default pt-4">
        <p class="mb-2 text-xs font-medium uppercase tracking-wide text-muted">Specializations</p>
        <div class="space-y-2">
          <div v-for="s in (r.services || [])" :key="s.id" class="grid gap-2 sm:grid-cols-[1fr_1fr_100px_auto] items-center">
            <UInput v-model="s.name" size="xs" placeholder="Specialization name" />
            <UInput v-model="s.slug" size="xs" placeholder="slug" />
            <div class="flex items-center gap-2"><UBadge :color="s.isDisabled?'error':'success'" variant="subtle" size="xs">{{s.isDisabled?'Off':'On'}}</UBadge></div>
            <div class="flex gap-1">
              <UButton size="xs" color="neutral" variant="ghost" label="Save" :loading="busy===`s-${s.id}`" @click="saveService(s)" />
              <UButton size="xs" :color="s.isDisabled?'success':'warning'" variant="ghost" :label="s.isDisabled?'Enable':'Disable'" @click="toggleService(s)" />
              <UButton size="xs" color="error" variant="ghost" label="Delete" @click="removeService(s.id)" />
            </div>
          </div>
          <div class="grid gap-2 sm:grid-cols-[1fr_1fr_100px_auto] items-center pt-2">
            <UInput v-model="svc(r.id).name" size="xs" placeholder="New specialization" />
            <UInput v-model="svc(r.id).slug" size="xs" placeholder="slug" />
            <UInput v-model="svc(r.id).sortOrder" type="number" size="xs" placeholder="Sort" />
            <UButton size="xs" color="primary" variant="soft" label="Add" :loading="busy===`svc-${r.id}`" @click="createService(r.id)" />
          </div>
        </div>
      </div>
    </UCard>
  </div>
</template>
