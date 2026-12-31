<script setup lang="ts">
definePageMeta({ layout:'admin', middleware:'admin-auth' })
useSeoMeta({ title: 'Admin - Categories', robots: 'noindex, nofollow' })
const q = ref('')
const expanded = ref<Set<number>>(new Set())
const { data, pending, refresh } = await useFetch('/api/admin/categories', { key:'admin-categories' })
const rows = computed(()=>((data.value as any)?.categories||[]) as any[])
const filtered = computed(() => {
  const needle = q.value.trim().toLowerCase()
  if (!needle) return rows.value
  return rows.value.filter((c:any) => `${c.name} ${c.slug} ${(c.services||[]).map((s:any)=>s.name+' '+s.slug).join(' ')}`.toLowerCase().includes(needle))
})
const page = ref(1)
const pageSize = 20
watch(q, () => { page.value = 1 })
const total = computed(() => filtered.value.length)
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const form = reactive({ name:'', slug:'' })
const svcForm = reactive<Record<number, { name:string; slug:string }>>({})
const busy = ref<string|number|null>(null)

function toggleExpand(id:number){ const s=new Set(expanded.value); s.has(id)?s.delete(id):s.add(id); expanded.value=s }
function svc(id:number){ if(!svcForm[id]) svcForm[id] = { name:'', slug:'' }; return svcForm[id] }
async function create(){ busy.value='cat'; try{ await $fetch('/api/admin/categories',{method:'POST',body:form}); form.name='';form.slug=''; await refresh() } finally{busy.value=null} }
async function save(r:any){ busy.value=r.id; try{ await $fetch(`/api/admin/categories/${r.id}`,{method:'PATCH',body:{name:r.name,slug:r.slug,isDisabled:r.isDisabled}}); await refresh()} finally{busy.value=null} }
async function toggle(r:any){ r.isDisabled=!r.isDisabled; await save(r) }
async function removeRow(id:number){ if(!confirm('Delete category?')) return; await $fetch(`/api/admin/categories/${id}`,{method:'DELETE'}); await refresh() }

async function createService(categoryId:number){ const f=svc(categoryId); busy.value=`svc-${categoryId}`; try{ await $fetch('/api/admin/services',{method:'POST',body:{categoryId,name:f.name,slug:f.slug}}); f.name='';f.slug=''; await refresh(); expanded.value = new Set([...expanded.value, categoryId]) } finally{busy.value=null} }
async function saveService(s:any){ busy.value=`s-${s.id}`; try{ await $fetch(`/api/admin/services/${s.id}`,{method:'PATCH',body:{name:s.name,slug:s.slug,isDisabled:s.isDisabled}}); await refresh()} finally{busy.value=null} }
async function toggleService(s:any){ s.isDisabled=!s.isDisabled; await saveService(s) }
async function removeService(id:number){ if(!confirm('Delete specialization?')) return; await $fetch(`/api/admin/services/${id}`,{method:'DELETE'}); await refresh() }
</script>
<template>
  <div class="space-y-4">
    <div class="sticky top-0 z-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-default/95 backdrop-blur border-b border-default">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div><h1 class="text-2xl font-bold text-highlighted">Categories & specializations</h1><p class="mt-1 text-sm text-muted">Manage categories and the specializations shown when posting jobs. Disabled items are hidden from job posting.</p></div>
        <UInput v-model="q" icon="i-lucide-search" placeholder="Search categories/specializations..." class="w-full sm:w-72" />
      </div>
    </div>
    <UCard variant="outline">
      <div class="grid gap-3 sm:grid-cols-3">
        <UInput v-model="form.name" placeholder="Category name" />
        <UInput v-model="form.slug" placeholder="slug" />
        <UButton label="Add category" :loading="busy==='cat'" @click="create" />
      </div>
    </UCard>

    <div v-if="pending" class="space-y-2"><USkeleton v-for="n in 4" :key="n" class="h-16 w-full" /></div>
    <UCard v-else-if="!paged.length" variant="outline"><p class="text-sm text-muted py-4 text-center">No categories found.</p></UCard>
    <UCard v-for="(r, idx) in paged" :key="r.id" variant="outline" :ui="{ body: 'p-0 sm:p-0' }" :class="idx % 2 === 0 ? 'bg-default' : 'bg-muted/10'">
      <button class="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-elevated/30" @click="toggleExpand(r.id)">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <p class="font-medium text-highlighted truncate">{{ r.name }}</p>
            <UBadge :color="r.isDisabled?'error':'success'" variant="subtle" size="xs">{{r.isDisabled?'Disabled':'Active'}}</UBadge>
            <UBadge color="neutral" variant="subtle" size="xs">{{ (r.services||[]).length }} specializations</UBadge>
          </div>
          <p class="text-xs text-muted truncate">{{ r.slug }}</p>
        </div>
        <UIcon :name="expanded.has(r.id) ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'" class="size-4 text-muted shrink-0" />
      </button>

      <div v-if="expanded.has(r.id)" class="border-t border-default p-4 space-y-4">
        <div class="grid flex-1 gap-2 sm:grid-cols-[1fr_1fr_auto] items-end">
          <UFormField label="Name"><UInput v-model="r.name" size="sm" /></UFormField>
          <UFormField label="Slug"><UInput v-model="r.slug" size="sm" /></UFormField>
          <div class="flex gap-2">
            <UButton size="sm" color="neutral" variant="outline" label="Save" :loading="busy===r.id" @click="save(r)"/>
            <UButton size="sm" :color="r.isDisabled?'success':'warning'" variant="soft" :label="r.isDisabled?'Enable':'Disable'" @click="toggle(r)"/>
            <UButton size="sm" color="error" variant="ghost" label="Delete" @click="removeRow(r.id)"/>
          </div>
        </div>

        <div>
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
            <div class="grid gap-2 sm:grid-cols-[1fr_1fr_auto] items-center pt-2">
              <UInput v-model="svc(r.id).name" size="xs" placeholder="New specialization" />
              <UInput v-model="svc(r.id).slug" size="xs" placeholder="slug" />
              <UButton size="xs" color="primary" variant="soft" label="Add" :loading="busy===`svc-${r.id}`" @click="createService(r.id)" />
            </div>
          </div>
        </div>
      </div>
    </UCard>
    <div v-if="total > pageSize" class="flex items-center justify-between gap-3 border-t border-default px-1 py-3">
      <p class="text-xs text-muted">{{ total }} category(ies)</p>
      <UPagination v-model:page="page" :items-per-page="pageSize" :total="total" />
    </div>
  </div>
</template>
