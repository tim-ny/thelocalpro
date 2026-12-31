<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'pro-onboarded' })
useSeoMeta({ title: 'CRM', robots: 'noindex, follow' })

type Client = { customerId:number; name:string|null; email:string; lastJobId:number; lastJobTitle:string; lastJobStatus:string }
type Note = { id:number; note:string; followUpAt:string|null; createdAt:string }
const { data, pending } = await useFetch<{ clients: Client[] }>('/api/pro/crm/clients')
const selected = ref<Client | null>(null)
const notes = ref<Note[]>([])
const note = ref('')
const followUpAt = ref('')
const busy = ref(false)

async function openClient(c: Client) {
  selected.value = c
  const res = await $fetch<{ notes: Note[] }>('/api/pro/crm/notes', { query: { customerUserId: c.customerId } })
  notes.value = res.notes
}
async function addNote() {
  if (!selected.value || !note.value.trim()) return
  busy.value = true
  try {
    await $fetch('/api/pro/crm/notes', { method:'POST', body:{ customerUserId: selected.value.customerId, note: note.value, followUpAt: followUpAt.value ? new Date(followUpAt.value).toISOString() : undefined } })
    note.value = ''; followUpAt.value = ''
    await openClient(selected.value)
  } finally { busy.value = false }
}
</script>
<template>
  <DashboardProDashboardShell v-slot="{ }" active-tab="jobs">
    <div class="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <UCard variant="outline" :ui="{ body:'p-0' }">
        <template #header><h2 class="font-semibold text-highlighted">Clients</h2></template>
        <div v-if="pending" class="p-3 space-y-2"><USkeleton v-for="n in 4" :key="n" class="h-10 w-full" /></div>
        <UEmpty v-else-if="!data?.clients?.length" icon="i-lucide-users" title="No clients yet" description="Customers you quote will appear here." class="p-4" />
        <ul v-else class="divide-y divide-default">
          <li v-for="c in data.clients" :key="c.customerId">
            <button class="w-full p-3 text-left hover:bg-elevated/50" :class="selected?.customerId===c.customerId ? 'bg-primary/10' : ''" @click="openClient(c)">
              <p class="text-sm font-medium text-highlighted truncate">{{ c.name || c.email }}</p>
              <p class="text-xs text-muted truncate">{{ c.lastJobTitle }}</p>
            </button>
          </li>
        </ul>
      </UCard>

      <UCard variant="outline">
        <template #header><h2 class="font-semibold text-highlighted">{{ selected ? (selected.name || selected.email) : 'Client details' }}</h2></template>
        <UEmpty v-if="!selected" icon="i-lucide-user" title="Select a client" description="Choose a client to view notes and follow-ups." />
        <div v-else class="space-y-4">
          <div class="grid gap-2 sm:grid-cols-[1fr_220px_auto] items-end">
            <UFormField label="Note"><UTextarea v-model="note" :rows="2" placeholder="Add note..." /></UFormField>
            <UFormField label="Follow-up (optional)"><UInput v-model="followUpAt" type="datetime-local" /></UFormField>
            <UButton label="Add note" :loading="busy" :disabled="!note.trim()" @click="addNote" />
          </div>
          <ul class="divide-y divide-default">
            <li v-for="n in notes" :key="n.id" class="py-3">
              <p class="text-sm text-highlighted whitespace-pre-wrap">{{ n.note }}</p>
              <p class="mt-1 text-xs text-muted">{{ new Date(n.createdAt).toLocaleString() }}<span v-if="n.followUpAt"> · Follow-up: {{ new Date(n.followUpAt).toLocaleString() }}</span></p>
            </li>
          </ul>
          <p v-if="!notes.length" class="text-sm text-muted">No notes yet.</p>
        </div>
      </UCard>
    </div>
  </DashboardProDashboardShell>
</template>
