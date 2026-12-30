<script setup lang="ts">
import type { DashboardJob } from '../../shared/types/dashboard'

definePageMeta({ layout: 'dashboard', middleware: 'pro-onboarded' })
useSeoMeta({ title: 'Jobs to quote', robots: 'noindex, follow' })

const amounts = reactive<Record<number, number | undefined>>({})
const notes = reactive<Record<number, string>>({})
const submitting = reactive<Record<number, boolean>>({})
const notices = reactive<Record<number, { color: 'success' | 'error'; title: string; description?: string } | null>>({})

function budgetAmount(job: DashboardJob): number | null {
  // Prefer max (customer's ceiling) then min; amount is in cents.
  if (job.budgetMax !== null && job.budgetMax !== undefined) return job.budgetMax
  if (job.budgetMin !== null && job.budgetMin !== undefined) return job.budgetMin
  return null
}

function formatBudgetLabel(job: DashboardJob): string | null {
  const amount = budgetAmount(job)
  if (amount === null) return null
  return `$${(amount / 100).toFixed(0)}`
}

async function sendQuote(jobId: number, amountDollars: number, accept = false) {
  if (!amountDollars || amountDollars <= 0) {
    notices[jobId] = { color: 'error', title: 'Enter a valid quote amount.' }
    return
  }

  submitting[jobId] = true
  notices[jobId] = null
  try {
    await $fetch('/api/pro/quotes', { method: 'POST', body: { jobId, amount: Math.round(amountDollars * 100), accept, note: notes[jobId] || '' } })
    notices[jobId] = accept
      ? { color: 'success', title: 'Budget accepted. Deal closed.', description: 'This job moved to In progress.' }
      : { color: 'success', title: 'Quote sent.', description: 'This job will move out of your quote list.' }
    await refreshNuxtData('pro-dashboard')
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string }; message?: string }
    notices[jobId] = { color: 'error', title: 'Could not send quote', description: err?.data?.statusMessage || err?.message || 'Please try again.' }
  } finally {
    submitting[jobId] = false
  }
}

async function submitQuote(job: DashboardJob) {
  await sendQuote(job.id, amounts[job.id] ?? 0, false)
}

async function acceptBudget(job: DashboardJob) {
  const amount = budgetAmount(job)
  if (amount === null) return
  amounts[job.id] = amount / 100
  await sendQuote(job.id, amount / 100, true)
}
</script>

<template>
  <DashboardProDashboardShell v-slot="{ eligibleJobs, pending, stats }" active-tab="jobs">
    <div class="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      <UCard v-for="item in [
        { label: 'Leads', value: stats.eligible ?? 0 },
        { label: 'Quotes sent', value: (stats as any).quotesSent ?? 0 },
        { label: 'Jobs won', value: (stats as any).jobsWon ?? 0 },
        { label: 'Accepted value', value: `$${(((stats as any).acceptedValue ?? 0) / 100).toFixed(0)}` },
      ]" :key="item.label" variant="outline" :ui="{ body: 'p-3 sm:p-4' }">
        <p class="text-xs text-muted">{{ item.label }}</p>
        <p class="mt-1 text-lg font-semibold text-highlighted">{{ item.value }}</p>
      </UCard>
    </div>
    <DashboardJobList
      title="Jobs to quote"
      :jobs="eligibleJobs"
      :pending="pending"
      empty-description="When customers post jobs matching your category and service radius, they’ll appear here."
      empty-icon="i-lucide-briefcase"
      action-label="Update profile"
      action-to="/pro/settings/business/profile"
    >
      <template #actions="{ job }">
        <div class="space-y-2">
          <div class="flex flex-col gap-2 sm:flex-row sm:items-end">
            <UFormField :name="`amount-${job.id}`" label="Your quote (USD)" class="min-w-0 flex-1">
              <UInput
                v-model="amounts[job.id]"
                type="number"
                min="1"
                step="1"
                icon="i-lucide-badge-dollar-sign"
                placeholder="Enter amount"
                class="w-full"
              />
            </UFormField>
            <UButton
              label="Send quote"
              icon="i-lucide-send"
              class="sm:mb-0"
              :loading="!!submitting[job.id]"
              :disabled="!!submitting[job.id]"
              @click="submitQuote(job)"
            />
          </div>
          <UFormField :name="`note-${job.id}`" label="Proposal note (optional)">
            <UTextarea v-model="notes[job.id]" :rows="2" placeholder="Scope, timeline, what's included..." class="w-full" />
          </UFormField>

          <div v-if="formatBudgetLabel(job)" class="flex flex-wrap items-center gap-2">
            <UButton
              :label="`Accept budget & start (${formatBudgetLabel(job)})`"
              icon="i-lucide-check-circle"
              color="neutral"
              variant="outline"
              size="sm"
              :loading="!!submitting[job.id]"
              :disabled="!!submitting[job.id]"
              @click="acceptBudget(job)"
            />
            <span class="text-xs text-muted">Accept the listed budget to close the deal and move this job to In progress.</span>
          </div>

          <UAlert
            v-if="notices[job.id]"
            :color="notices[job.id]?.color"
            variant="subtle"
            :title="notices[job.id]?.title"
            :description="notices[job.id]?.description"
          />
          <p class="text-xs text-muted">Quote directly from this card. Once sent, this job leaves your “Jobs to quote” list.</p>
        </div>
      </template>
    </DashboardJobList>
  </DashboardProDashboardShell>
</template>
