<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'pro-onboarded' })
useSeoMeta({ title: 'Availability', robots: 'noindex, follow' })

const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
type Slot = { dayOfWeek:number; startTime:string; endTime:string; enabled:boolean }
const { data, refresh } = await useFetch<{ availability: Slot[] }>('/api/pro/availability')
const slots = ref<Slot[]>([])
watchEffect(() => {
  if (data.value?.availability) slots.value = data.value.availability.map(s => ({ dayOfWeek: s.dayOfWeek, startTime: s.startTime, endTime: s.endTime, enabled: s.enabled }))
})
const saving = ref(false)
const msg = ref('')
function addSlot() { slots.value = [...slots.value, { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', enabled: true }] }
function removeSlot(i:number){ slots.value = slots.value.filter((_,idx)=>idx!==i) }
async function save() {
  saving.value = true; msg.value = ''
  try { await $fetch('/api/pro/availability', { method:'POST', body:{ slots: slots.value } }); msg.value = 'Saved.'; await refresh() }
  catch (e:any) { msg.value = e?.data?.statusMessage || 'Could not save.' }
  finally { saving.value = false }
}
</script>

<template>
  <DashboardProDashboardShell v-slot="{ }" active-tab="settings">
    <UCard variant="outline">
      <template #header>
        <div class="flex items-center justify-between gap-3">
          <div>
            <h2 class="font-semibold text-highlighted">Availability</h2>
            <p class="mt-1 text-xs text-muted">Set your weekly working hours for scheduling.</p>
          </div>
          <UButton size="xs" color="neutral" variant="outline" label="Add slot" @click="addSlot" />
        </div>
      </template>
      <div class="space-y-3">
        <div v-for="(slot,i) in slots" :key="i" class="grid gap-2 sm:grid-cols-[120px_1fr_1fr_auto_auto] items-end">
          <UFormField label="Day"><USelect v-model="slot.dayOfWeek" :items="days.map((d,idx)=>({label:d,value:idx}))" value-key="value" label-key="label" /></UFormField>
          <UFormField label="Start"><UInput v-model="slot.startTime" type="time" /></UFormField>
          <UFormField label="End"><UInput v-model="slot.endTime" type="time" /></UFormField>
          <UCheckbox v-model="slot.enabled" label="Enabled" />
          <UButton size="xs" color="neutral" variant="ghost" icon="i-lucide-trash-2" @click="removeSlot(i)" />
        </div>
        <p v-if="!slots.length" class="text-sm text-muted">No availability slots yet.</p>
        <div class="flex items-center gap-3">
          <UButton label="Save availability" :loading="saving" @click="save" />
          <span v-if="msg" class="text-sm text-muted">{{ msg }}</span>
        </div>
      </div>
    </UCard>
  </DashboardProDashboardShell>
</template>
