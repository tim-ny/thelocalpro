<script setup lang="ts">
definePageMeta({ layout: 'dashboard', middleware: 'pro-onboarded' })
useSeoMeta({ title: 'Jobs to quote', robots: 'noindex, follow' })

const quoteOpen = ref(false)
const quotingJob = ref<any>(null)
const amount = ref<number | undefined>(undefined)
const submitting = ref(false)
const notice = ref<{ color: 'success' | 'error'; title: string; description?: string } | null>(null)

function openQuote(job: any) {
  quotingJob.value = job
  amount.value = undefined
  notice.value = null
  quoteOpen.value = true
}

async function submitQuote() {
  if (!quotingJob.value?.id || !amount.value || amount.value <= 0) {
    notice.value = { color: 'error', title: 'Enter a valid quote amount.' }
    return
  }
  submitting.value = true
  notice.value = null
  try {
    await $fetch('/api/pro/quotes', { method: 'POST', body: { jobId: quotingJob.value.id, amount: Math.round(amount.value * 100) } })
    notice.value = { color: 'success', title: 'Quote sent successfully', description: 'The customer will be notified and can review your quote.' }
    await refreshNuxtData('pro-dashboard')
    setTimeout(() => { quoteOpen.value = false }, 1200)
  } catch (e: any) {
    notice.value = { color: 'error', title: 'Could not send quote', description: e?.data?.statusMessage || e?.message || 'Please try again.' }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <DashboardProDashboardShell v-slot="{ eligibleJobs, pending }" active-tab="jobs">
    <div class="space-y-4">
      <DashboardJobList
        title="Jobs to quote"
        :jobs="eligibleJobs"
        :pending="pending"
        empty-description="When customers post jobs matching your category and service radius, they’ll appear here."
        empty-icon="i-lucide-briefcase"
        action-label="Update profile"
        action-to="/pro/settings/business/profile"
      />

      <UCard v-if="eligibleJobs?.length" variant="subtle">
        <p class="text-sm text-muted">Open a job and send a quote to the customer.</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <UButton v-for="job in eligibleJobs.slice(0, 5)" :key="job.id" size="xs" color="neutral" variant="outline" :label="`Quote: ${job.title.slice(0, 28)}`" @click="openQuote(job)" />
        </div>
      </UCard>
    </div>

    <UModal v-model:open="quoteOpen" title="Send a quote" description="Enter your quote amount for this job.">
      <template #body>
        <div class="space-y-4">
          <div v-if="quotingJob" class="rounded-md border border-default p-3">
            <p class="font-medium text-highlighted">{{ quotingJob.title }}</p>
            <p class="mt-1 text-sm text-muted line-clamp-2">{{ quotingJob.description }}</p>
          </div>
          <UFormField label="Quote amount (USD)" name="amount" required>
            <UInput v-model="amount" type="number" min="1" step="1" icon="i-lucide-badge-dollar-sign" placeholder="250" class="w-full" />
          </UFormField>
          <UAlert v-if="notice" :color="notice.color" variant="subtle" :title="notice.title" :description="notice.description" />
        </div>
      </template>
      <template #footer>
        <div class="flex w-full justify-end gap-2">
          <UButton label="Cancel" color="neutral" variant="ghost" @click="quoteOpen = false" />
          <UButton label="Send quote" icon="i-lucide-send" :loading="submitting" @click="submitQuote" />
        </div>
      </template>
    </UModal>
  </DashboardProDashboardShell>
</template>
