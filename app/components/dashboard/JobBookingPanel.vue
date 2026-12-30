<script setup lang="ts">
const props = defineProps<{ jobId: number; role: 'customer' | 'pro'; canPropose: boolean }>()
type Booking = { id: number; scheduledAt: string; note: string | null; status: 'proposed' | 'confirmed' | 'cancelled' }
const { data, refresh, pending } = await useFetch<{ bookings: Booking[] }>(() => `/api/bookings?jobId=${props.jobId}`, { key: `bookings-${props.jobId}` })
const { data: availData } = await useFetch<{ availability: Array<{dayOfWeek:number; startTime:string; endTime:string}> }>(() => `/api/bookings/availability?jobId=${props.jobId}`, { key: `booking-avail-${props.jobId}` })
const suggestions = computed(() => {
  const out: Array<{ label: string; value: string }> = []
  const slots = availData.value?.availability || []
  const now = new Date()
  for (let i=0;i<14 && out.length<6;i++) {
    const d = new Date(now); d.setDate(now.getDate()+i)
    for (const slot of slots) {
      if (slot.dayOfWeek !== d.getDay()) continue
      const [hh,mm] = slot.startTime.split(':').map(Number)
      const dt = new Date(d); dt.setHours(hh||9, mm||0, 0, 0)
      if (dt <= now) continue
      out.push({ label: dt.toLocaleString([], { weekday:'short', month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' }), value: dt.toISOString().slice(0,16) })
    }
  }
  return out
})
const latest = computed(() => data.value?.bookings?.[0] ?? null)
const open = ref(false)
const when = ref('')
const note = ref('')
const busy = ref(false)
const msg = ref('')

async function propose() {
  busy.value = true; msg.value = ''
  try {
    await $fetch('/api/bookings/propose', { method: 'POST', body: { jobId: props.jobId, scheduledAt: new Date(when.value).toISOString(), note: note.value } })
    open.value = false; when.value = ''; note.value = ''
    await refresh()
  } catch (e: unknown) { const err = e as { data?: { statusMessage?: string } }; msg.value = err?.data?.statusMessage || 'Could not propose time.' }
  finally { busy.value = false }
}

async function respond(action: 'confirm' | 'cancel') {
  if (!latest.value) return
  busy.value = true; msg.value = ''
  try {
    await $fetch('/api/bookings/respond', { method: 'POST', body: { bookingId: latest.value.id, action } })
    await refresh()
  } catch (e: unknown) { const err = e as { data?: { statusMessage?: string } }; msg.value = err?.data?.statusMessage || 'Could not update booking.' }
  finally { busy.value = false }
}

async function cancelBooking() {
  if (!latest.value) return
  busy.value = true; msg.value = ''
  try {
    await $fetch('/api/bookings/cancel', { method: 'POST', body: { bookingId: latest.value.id } })
    await refresh()
  } catch (e: unknown) { const err = e as { data?: { statusMessage?: string } }; msg.value = err?.data?.statusMessage || 'Could not cancel booking.' }
  finally { busy.value = false }
}

function fmt(v: string) { return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(v)) }
</script>

<template>
  <div class="mt-3 rounded-lg border border-default bg-elevated/20 p-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-xs font-medium text-highlighted">Schedule</p>
      <UButton v-if="role==='pro' && canPropose" size="xs" color="neutral" variant="outline" :label="open ? 'Close' : 'Propose time'" @click="open = !open" />
    </div>
    <p v-if="pending" class="mt-2 text-xs text-muted">Loading schedule…</p>
    <div v-else-if="latest" class="mt-2">
      <p class="text-sm text-muted">
        <span class="font-medium text-highlighted">{{ fmt(latest.scheduledAt) }}</span>
        <UBadge class="ml-2" size="xs" :color="latest.status === 'confirmed' ? 'success' : latest.status === 'cancelled' ? 'neutral' : 'warning'" variant="subtle">{{ latest.status }}</UBadge>
      </p>
      <p v-if="latest.note" class="mt-1 text-xs text-muted">{{ latest.note }}</p>
      <div v-if="latest.status !== 'cancelled'" class="mt-2 flex gap-2">
        <UButton v-if="role === 'pro'" size="xs" color="neutral" variant="ghost" label="Cancel booking" :loading="busy" @click="cancelBooking" />
        <UButton v-if="role === 'customer' && latest.status === 'confirmed'" size="xs" color="neutral" variant="ghost" label="Cancel booking" :loading="busy" @click="cancelBooking" />
      </div>
    </div>
    <p v-else class="mt-2 text-xs text-muted">No schedule proposed yet.</p>

    <div v-if="role==='customer' && latest?.status === 'proposed'" class="mt-2 flex gap-2">
      <UButton size="xs" color="primary" label="Confirm time" :loading="busy" @click="respond('confirm')" />
      <UButton size="xs" color="neutral" variant="outline" label="Decline" :loading="busy" @click="respond('cancel')" />
    </div>

    <div v-if="open && role==='pro'" class="mt-3 space-y-2">
      <div v-if="suggestions.length" class="flex flex-wrap gap-2">
        <UButton v-for="s in suggestions" :key="s.value" size="xs" color="neutral" variant="outline" :label="s.label" @click="when = s.value" />
      </div>
      <UInput v-model="when" type="datetime-local" size="sm" />
      <UInput v-model="note" placeholder="Note (optional)" size="sm" />
      <UButton size="xs" label="Send proposal" :loading="busy" :disabled="!when" @click="propose" />
    </div>
    <p v-if="msg" class="mt-2 text-xs text-error">{{ msg }}</p>
  </div>
</template>
