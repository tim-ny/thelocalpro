<script setup lang="ts">
definePageMeta({ layout: 'dashboard' })
useSeoMeta({ title: 'Admin', robots: 'noindex, nofollow' })

const { data: verifs, refresh: refreshVerifs, error: verifError } = await useFetch('/api/admin/verifications')
const { data: tickets, refresh: refreshTickets, error: ticketError } = await useFetch('/api/admin/support')
const { data: kycData, refresh: refreshKyc } = await useFetch('/api/admin/kyc')
const busy = ref<string | null>(null)

async function setVerification(businessId: number, status: string) {
  busy.value = `v-${businessId}`
  try { await $fetch('/api/admin/verifications', { method: 'POST', body: { businessId, status } }); await refreshVerifs() }
  finally { busy.value = null }
}

async function setTicket(id: number, status: string) {
  busy.value = `t-${id}`
  try { await $fetch('/api/admin/support', { method: 'POST', body: { id, status } }); await refreshTickets() }
  finally { busy.value = null }
}

async function setKyc(userId: number, kycStatus: string) {
  busy.value = `k-${userId}`
  try { await $fetch('/api/admin/kyc', { method: 'POST', body: { userId, kycStatus } }); await refreshKyc() }
  finally { busy.value = null }
}
</script>

<template>
  <UContainer class="max-w-6xl py-8 space-y-8">
    <div>
      <h1 class="text-2xl font-bold text-highlighted">Admin</h1>
      <p class="mt-1 text-sm text-muted">Basic ops for verification and support. Access controlled by ADMIN_EMAILS.</p>
    </div>

    <UAlert v-if="verifError || ticketError" color="error" variant="subtle" title="Admin access required" description="Sign in with an admin email configured in ADMIN_EMAILS." />

    <UCard variant="outline">
      <template #header><h2 class="font-semibold text-highlighted">Business verifications</h2></template>
      <div class="overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead><tr class="text-left text-muted"><th class="p-2">Business</th><th class="p-2">Status</th><th class="p-2">License</th><th class="p-2">Insurance</th><th class="p-2">Actions</th></tr></thead>
          <tbody>
            <tr v-for="b in ((verifs as any)?.businesses || [])" :key="b.id" class="border-t border-default">
              <td class="p-2">{{ b.name }}</td>
              <td class="p-2"><UBadge size="xs" color="neutral" variant="subtle">{{ b.verificationStatus }}</UBadge></td>
              <td class="p-2">{{ b.licenseNumber || '—' }}</td>
              <td class="p-2">{{ b.insuranceProvider || '—' }}</td>
              <td class="p-2 flex gap-2">
                <UButton size="xs" color="success" variant="soft" label="Verify" :loading="busy===`v-${b.id}`" @click="setVerification(b.id,'verified')" />
                <UButton size="xs" color="error" variant="soft" label="Reject" :loading="busy===`v-${b.id}`" @click="setVerification(b.id,'rejected')" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </UCard>

    <UCard variant="outline">
      <template #header><h2 class="font-semibold text-highlighted">Support tickets</h2></template>
      <div class="space-y-3">
        <div v-for="t in ((tickets as any)?.tickets || [])" :key="t.id" class="rounded-lg border border-default p-3">
          <div class="flex flex-wrap items-center gap-2">
            <p class="font-medium text-highlighted">{{ t.subject }}</p>
            <UBadge size="xs" color="neutral" variant="subtle">{{ t.status }}</UBadge>
            <span class="text-xs text-muted">{{ t.category }}</span>
            <span class="ml-auto text-xs text-muted">{{ t.userEmail }}</span>
          </div>
          <p class="mt-2 text-sm text-muted whitespace-pre-wrap">{{ t.message }}</p>
          <div class="mt-2 flex gap-2">
            <UButton size="xs" color="neutral" variant="outline" label="In review" :loading="busy===`t-${t.id}`" @click="setTicket(t.id,'in_review')" />
            <UButton size="xs" color="success" variant="soft" label="Resolve" :loading="busy===`t-${t.id}`" @click="setTicket(t.id,'resolved')" />
            <UButton size="xs" color="neutral" variant="ghost" label="Close" :loading="busy===`t-${t.id}`" @click="setTicket(t.id,'closed')" />
          </div>
        </div>
      </div>
    </UCard>
    <UCard variant="outline">
      <template #header><h2 class="font-semibold text-highlighted">KYC (basic plumbing)</h2></template>
      <div class="overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead><tr class="text-left text-muted"><th class="p-2">User</th><th class="p-2">Role</th><th class="p-2">KYC</th><th class="p-2">Actions</th></tr></thead>
          <tbody>
            <tr v-for="u in ((kycData as any)?.users || [])" :key="u.id" class="border-t border-default">
              <td class="p-2">{{ u.name || u.email }}</td><td class="p-2">{{ u.role }}</td>
              <td class="p-2"><UBadge size="xs" color="neutral" variant="subtle">{{ u.kycStatus }}</UBadge></td>
              <td class="p-2 flex gap-2">
                <UButton size="xs" color="success" variant="soft" label="Verify" :loading="busy===`k-${u.id}`" @click="setKyc(u.id,'verified')" />
                <UButton size="xs" color="error" variant="soft" label="Reject" :loading="busy===`k-${u.id}`" @click="setKyc(u.id,'rejected')" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </UCard>
  </UContainer>
</template>
