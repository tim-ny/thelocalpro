<script setup lang="ts">
import { categories } from '../../data/landing'
import type { DashboardJob } from '../../../shared/types/dashboard'

const props = withDefaults(
  defineProps<{
    jobs?: DashboardJob[]
    pending?: boolean
    title: string
    emptyDescription: string
    emptyIcon?: string
    actionTo?: string
    actionLabel?: string
    actionClick?: () => void
    showQuotes?: boolean
    allowAcceptQuote?: boolean
    allowCancel?: boolean
    allowComplete?: boolean
    allowReview?: boolean
    allowCustomerReview?: boolean
    allowUndoCancel?: boolean
    statusActionScope?: 'customer' | 'pro'
  }>(),
  {
    jobs: () => [],
    pending: false,
    emptyIcon: 'i-lucide-inbox',
    actionTo: '/post-job',
    actionLabel: 'Post a job',
    actionClick: undefined,
    showQuotes: false,
    allowAcceptQuote: false,
    allowCancel: false,
    allowComplete: false,
    allowReview: false,
    allowCustomerReview: false,
    allowUndoCancel: false,
    statusActionScope: 'customer',
  },
)

const acceptingQuoteId = ref<number | null>(null)
const acceptNotice = ref<{ quoteId: number; color: 'success' | 'error'; title: string } | null>(null)
const actionBusyId = ref<number | null>(null)
const actionNotice = ref<{ jobId: number; color: 'success' | 'error'; title: string } | null>(null)
const reviewOpenJobId = ref<number | null>(null)
const reviewMode = ref<'pro' | 'customer'>('pro')
const reviewRating = ref<number>(5)
const reviewComment = ref('')
const reviewBusy = ref(false)
const reviewedJobIds = ref<Set<number>>(new Set())
const reviewedCustomerJobIds = ref<Set<number>>(new Set())
const timelineJobId = ref<number | null>(null)
const timeline = ref<Record<number, Array<{id:number; type:string; fromStatus:string|null; toStatus:string|null; note:string|null; createdAt:string; actorName:string|null}>>>({})
const timelineLoading = ref<number | null>(null)

async function toggleTimeline(jobId: number) {
  if (timelineJobId.value === jobId) { timelineJobId.value = null; return }
  timelineJobId.value = jobId
  if (timeline.value[jobId]) return
  timelineLoading.value = jobId
  try {
    const res = await $fetch<{ events: any[] }>(`/api/jobs/events?jobId=${jobId}`)
    timeline.value = { ...timeline.value, [jobId]: res.events as any }
  } catch {
    timeline.value = { ...timeline.value, [jobId]: [] }
  } finally {
    timelineLoading.value = null
  }
}

function openReview(jobId: number, mode: 'pro' | 'customer' = 'pro') {
  reviewOpenJobId.value = jobId
  reviewMode.value = mode
  reviewRating.value = 5
  reviewComment.value = ''
  actionNotice.value = null
}

async function submitReview(jobId: number) {
  reviewBusy.value = true
  actionNotice.value = null
  try {
    const endpoint = reviewMode.value === 'customer' ? '/api/reviews/customer' : '/api/reviews'
    await $fetch(endpoint, { method: 'POST', body: { jobId, rating: reviewRating.value, comment: reviewComment.value } })
    actionNotice.value = { jobId, color: 'success', title: reviewMode.value === 'customer' ? 'Customer review submitted.' : 'Review submitted. Thank you!' }
    if (reviewMode.value === 'customer') reviewedCustomerJobIds.value = new Set([...reviewedCustomerJobIds.value, jobId])
    else reviewedJobIds.value = new Set([...reviewedJobIds.value, jobId])
    reviewOpenJobId.value = null
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string }; message?: string }
    actionNotice.value = { jobId, color: 'error', title: err?.data?.statusMessage || err?.message || 'Could not submit review.' }
  } finally {
    reviewBusy.value = false
  }
}

async function refreshScope() {
  if (props.statusActionScope === 'pro') await refreshNuxtData('pro-dashboard')
  else await refreshNuxtData('customer-dashboard')
}

async function acceptQuote(quoteId: number) {
  acceptingQuoteId.value = quoteId
  acceptNotice.value = null
  try {
    await $fetch('/api/quotes/accept', { method: 'POST', body: { quoteId } })
    acceptNotice.value = { quoteId, color: 'success', title: 'Quote accepted. Job moved to In progress.' }
    await refreshNuxtData('customer-dashboard')
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string }; message?: string }
    acceptNotice.value = { quoteId, color: 'error', title: err?.data?.statusMessage || err?.message || 'Could not accept quote.' }
  } finally {
    acceptingQuoteId.value = null
  }
}

function sortedQuotes(quotes: DashboardJob['quotes']) {
  return [...(quotes || [])].sort((a, b) => {
    if (a.status === 'accepted' && b.status !== 'accepted') return -1
    if (b.status === 'accepted' && a.status !== 'accepted') return 1
    return a.amount - b.amount
  })
}

function isLowestQuote(quote: NonNullable<DashboardJob['quotes']>[number], quotes: DashboardJob['quotes']) {
  const pending = (quotes || []).filter((q) => q.status === 'pending')
  if (pending.length < 2) return false
  const min = Math.min(...pending.map((q) => q.amount))
  return quote.status === 'pending' && quote.amount === min
}

const confirmCancelJobId = ref<number | null>(null)
const confirmCompleteJobId = ref<number | null>(null)

function requestCancelJob(jobId: number) {
  confirmCancelJobId.value = jobId
}
function requestCompleteJob(jobId: number) {
  confirmCompleteJobId.value = jobId
}

async function cancelJob(jobId: number) {
  actionBusyId.value = jobId
  actionNotice.value = null
  try {
    await $fetch('/api/jobs/cancel', { method: 'POST', body: { jobId } })
    actionNotice.value = { jobId, color: 'success', title: 'Job cancelled. You can undo this within 10 minutes.' }
    confirmCancelJobId.value = null
    await refreshScope()
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string }; message?: string }
    actionNotice.value = { jobId, color: 'error', title: err?.data?.statusMessage || err?.message || 'Could not cancel job.' }
  } finally {
    actionBusyId.value = null
  }
}

function canUndoCancel(job: DashboardJob) {
  if (job.status !== 'cancelled' || !job.cancelledAt) return false
  return Date.now() - new Date(job.cancelledAt).getTime() <= 10 * 60 * 1000
}

async function undoCancel(jobId: number) {
  actionBusyId.value = jobId
  actionNotice.value = null
  try {
    await $fetch('/api/jobs/undo-cancel', { method: 'POST', body: { jobId } })
    actionNotice.value = { jobId, color: 'success', title: 'Job restored.' }
    await refreshScope()
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string }; message?: string }
    actionNotice.value = { jobId, color: 'error', title: err?.data?.statusMessage || err?.message || 'Could not restore job.' }
  } finally {
    actionBusyId.value = null
  }
}

async function completeJob(jobId: number) {
  actionBusyId.value = jobId
  actionNotice.value = null
  try {
    const endpoint = props.statusActionScope === 'pro' ? '/api/pro/jobs/complete' : '/api/jobs/complete'
    const res = await $fetch<{ ok: boolean; status?: string }>(endpoint, { method: 'POST', body: { jobId } })
    actionNotice.value = {
      jobId,
      color: 'success',
      title: res?.status === 'completed' ? 'Job completed by both parties.' : 'Completion confirmed. Waiting for the other party to confirm.',
    }
    confirmCompleteJobId.value = null
    await refreshScope()
  } catch (e: unknown) {
    const err = e as { data?: { statusMessage?: string }; message?: string }
    actionNotice.value = { jobId, color: 'error', title: err?.data?.statusMessage || err?.message || 'Could not complete job.' }
  } finally {
    actionBusyId.value = null
  }
}

const page = ref(1)
const pageSize = 10

const total = computed(() => props.jobs?.length ?? 0)
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize)))
const pagedJobs = computed(() => {
  const start = (page.value - 1) * pageSize
  return (props.jobs ?? []).slice(start, start + pageSize)
})
const rangeLabel = computed(() => {
  if (!total.value) return ''
  const start = (page.value - 1) * pageSize + 1
  const end = Math.min(page.value * pageSize, total.value)
  return `Showing ${start}-${end} of ${total.value}`
})

watch(() => props.jobs, () => { page.value = 1 })
watch(totalPages, (value) => { if (page.value > value) page.value = value })

const emptyActions = computed(() =>
  props.actionClick
    ? [{ label: props.actionLabel, onClick: props.actionClick }]
    : [{ label: props.actionLabel, to: props.actionTo }],
)

const timingLabels: Record<string, string> = {
  asap: 'ASAP',
  '1-week': '1 week',
  '1-month': '1 month',
  quotes: 'Getting quotes',
  flexible: 'Flexible',
}

const statusMeta: Record<
  DashboardJob['status'],
  { label: string; tone: string; pill: string }
> = {
  active: {
    label: 'Live',
    tone: 'text-success',
    pill: 'bg-success/10 text-success ring-success/20',
  },
  quoted: {
    label: 'Quoted',
    tone: 'text-info',
    pill: 'bg-info/10 text-info ring-info/20',
  },
  in_progress: {
    label: 'In progress',
    tone: 'text-warning',
    pill: 'bg-warning/10 text-warning ring-warning/20',
  },
  completed: {
    label: 'Completed',
    tone: 'text-success',
    pill: 'bg-success/10 text-success ring-success/20',
  },
  cancelled: {
    label: 'Cancelled',
    tone: 'text-muted',
    pill: 'bg-muted text-muted ring-default',
  },
}

function statusFor(job: DashboardJob) {
  return statusMeta[job.status]
}
function categoryName(slug: string | null): string | null {
  if (!slug) return null
  return categories.find((category) => category.slug === slug)?.name ?? slug
}
function categoryIcon(slug: string | null): string {
  return (
    categories.find((category) => category.slug === slug)?.icon ??
    'i-lucide-tag'
  )
}
function shortLocation(value: string | null): string | null {
  if (!value) return null
  const parts = value.split(',').map((part) => part.trim())
  if (parts.length < 2) return parts[0] ?? null
  return `${parts[0]}, ${parts[1]!.split(/\s+/)[0]}`
}
function timingLabel(value: string | null): string | null {
  return value ? (timingLabels[value] ?? value) : null
}
function formatMoney(cents: number | null): string {
  return cents === null ? '' : `$${(cents / 100).toFixed(0)}`
}
function budget(job: DashboardJob): string {
  if (job.budgetMin === null && job.budgetMax === null)
    return 'Flexible'
  if (job.budgetMin !== null && job.budgetMax !== null)
    return `${formatMoney(job.budgetMin)}–${formatMoney(job.budgetMax)}`
  return formatMoney(job.budgetMin ?? job.budgetMax) || 'Flexible'
}
function postedLabel(value: string): string {
  return timeAgo(value)
}
</script>

<template>
  <div v-if="props.pending" class="space-y-3">
    <UCard
      v-for="n in 3"
      :key="n"
      variant="outline"
      :ui="{ body: 'p-4 sm:p-5' }"
    ><USkeleton class="h-32 w-full" /></UCard>
  </div>

  <UCard v-else-if="!props.jobs?.length" variant="outline">
    <UEmpty
      :icon="props.emptyIcon"
      :title="`No ${props.title.toLowerCase()} yet`"
      :description="props.emptyDescription"
      :actions="emptyActions"
    />
  </UCard>

  <div v-else class="space-y-4">
    <div class="flex items-center justify-between gap-3">
      <p class="text-sm text-muted">{{ rangeLabel }}</p>
      <p class="text-sm text-muted">{{ total }} {{ total === 1 ? 'job' : 'jobs' }}</p>
    </div>

    <ul class="space-y-3">
      <li v-for="job in pagedJobs" :key="job.id">
        <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5' }">
          <article>
            <!-- Location + freshness are the scan anchors. -->
            <div
              class="flex flex-wrap items-start justify-between gap-x-4 gap-y-2"
            >
              <div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5">
                <p
                  class="inline-flex min-w-0 items-center gap-1.5 rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary ring-1 ring-inset ring-primary/15"
                >
                  <UIcon
                    name="i-lucide-map-pin"
                    class="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span class="truncate">{{
                    shortLocation(job.location) || 'Location to confirm'
                  }}</span>
                </p>
                <p
                  v-if="categoryName(job.category)"
                  class="inline-flex items-center gap-1.5 rounded-md bg-elevated px-2 py-1 text-xs text-muted ring-1 ring-inset ring-default"
                >
                  <UIcon
                    :name="categoryIcon(job.category)"
                    class="size-3.5 shrink-0 text-primary/80"
                    aria-hidden="true"
                  />
                  <span>{{ categoryName(job.category) }}</span>
                </p>
              </div>

              <div class="flex shrink-0 items-center gap-2">
                <span
                  class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset"
                  :class="statusFor(job).pill"
                >
                  <span
                    class="size-1.5 rounded-full bg-current"
                    aria-hidden="true"
                  />
                  {{ statusFor(job).label }}
                </span>
                <span
                  class="inline-flex items-center gap-1.5 rounded-full bg-elevated px-2.5 py-1 text-xs font-medium text-muted ring-1 ring-inset ring-default"
                >
                  <UIcon
                    name="i-lucide-clock"
                    class="size-3 text-primary/80"
                    aria-hidden="true"
                  />
                  <span
                    ><span class="sr-only">Posted </span
                    >{{ postedLabel(job.createdAt) }}</span
                  >
                </span>
              </div>
            </div>

            <h3
              class="mt-2.5 line-clamp-2 wrap-break-word text-base font-semibold tracking-tight text-highlighted text-pretty sm:text-lg"
            >
              {{ job.title }}
            </h3>
            <p
              v-if="job.description"
              class="mt-1 line-clamp-2 text-sm leading-relaxed text-muted"
            >
              {{ job.description }}
            </p>

            <div v-if="job.attachments?.length" class="mt-3 flex flex-wrap gap-2">
              <a
                v-for="file in job.attachments.slice(0, 3)"
                :key="file.id || file.url"
                :href="file.url"
                target="_blank"
                rel="noopener noreferrer"
                class="group relative block size-14 overflow-hidden rounded-md ring-1 ring-inset ring-default bg-muted"
                :aria-label="`Open attachment ${file.name}`"
              >
                <NuxtImg
                  v-if="file.mimeType.startsWith('image/')"
                  :src="file.url"
                  :alt="file.name"
                  width="56"
                  height="56"
                  class="size-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <span v-else class="flex size-full items-center justify-center text-muted">
                  <UIcon name="i-lucide-file-video" class="size-5" aria-hidden="true" />
                </span>
              </a>
              <span
                v-if="job.attachments.length > 3"
                class="inline-flex size-14 items-center justify-center rounded-md bg-muted text-xs font-medium text-muted ring-1 ring-inset ring-default"
              >
                +{{ job.attachments.length - 3 }}
              </span>
            </div>

            <div v-if="props.showQuotes && job.quotes?.length" class="mt-4 space-y-2 rounded-lg border border-default bg-elevated/30 p-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="text-sm font-medium text-highlighted">Compare quotes ({{ job.quotes.length }})</p>
                <p class="text-xs text-muted">Sorted by price · review and accept the best fit</p>
              </div>
              <div class="space-y-2">
                <div
                  v-for="q in sortedQuotes(job.quotes)"
                  :key="q.id"
                  class="flex flex-col gap-2 rounded-md border border-default bg-default p-3 sm:flex-row sm:items-center sm:justify-between"
                  :class="q.status === 'accepted' ? 'ring-1 ring-inset ring-success/30' : (isLowestQuote(q, job.quotes) ? 'ring-1 ring-inset ring-primary/20' : '')"
                >
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <p class="truncate text-sm font-medium text-highlighted">{{ q.businessName || q.proName || 'Pro' }}</p>
                      <UBadge v-if="q.status === 'accepted'" color="success" variant="subtle" size="xs">Accepted</UBadge>
                      <UBadge v-else-if="isLowestQuote(q, job.quotes)" color="primary" variant="subtle" size="xs">Lowest</UBadge>
                    </div>
                    <p class="text-xs text-muted">{{ q.proName || 'Business owner' }} · {{ new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(q.createdAt)) }}</p>
                  </div>
                  <div class="flex flex-wrap items-center gap-2 sm:justify-end">
                    <UBadge color="neutral" variant="subtle" class="capitalize">{{ q.status }}</UBadge>
                    <p class="text-sm font-semibold text-highlighted">{{ formatMoney(q.amount) }}</p>
                    <UButton
                      v-if="props.allowAcceptQuote && q.status === 'pending'"
                      label="Accept quote"
                      size="xs"
                      color="primary"
                      :loading="acceptingQuoteId === q.id"
                      :disabled="acceptingQuoteId !== null"
                      @click="acceptQuote(q.id)"
                    />
                  </div>
                </div>
              </div>
              <UAlert
                v-if="acceptNotice && job.quotes.some(q => q.id === acceptNotice?.quoteId)"
                class="mt-2"
                :color="acceptNotice.color"
                variant="subtle"
                :title="acceptNotice.title"
              />
            </div>

            <ul class="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <li v-if="!props.showQuotes && (job.quoteCount || 0) > 0" class="inline-flex items-center gap-1.5 rounded-md bg-info/10 px-2 py-1 font-medium text-info ring-1 ring-inset ring-info/15">
                <UIcon name="i-lucide-badge-dollar-sign" class="size-3.5 shrink-0" aria-hidden="true" />
                <span>{{ job.quoteCount }} {{ job.quoteCount === 1 ? 'quote' : 'quotes' }}</span>
              </li>
              <li
                v-if="job.myQuoteStatus"
                class="inline-flex items-center gap-1.5 rounded-md bg-elevated px-2 py-1 text-muted ring-1 ring-inset ring-default"
              >
                <UIcon name="i-lucide-receipt" class="size-3.5 shrink-0 text-primary/80" aria-hidden="true" />
                <span>Your quote: {{ job.myQuoteStatus }}<template v-if="job.myQuoteAmount"> · KES {{ (job.myQuoteAmount / 100).toLocaleString() }}</template></span>
              </li>
              <li
                class="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2 py-1 font-medium text-primary ring-1 ring-inset ring-primary/15"
              >
                <UIcon
                  name="i-lucide-badge-dollar-sign"
                  class="size-3.5"
                  aria-hidden="true"
                />
                <span>{{ budget(job) }}</span>
              </li>
              <li
                v-if="timingLabel(job.preferredTiming)"
                class="inline-flex items-center gap-1.5 rounded-md bg-warning/10 px-2 py-1 text-warning ring-1 ring-inset ring-warning/15"
              >
                <UIcon
                  name="i-lucide-calendar-clock"
                  class="size-3.5"
                  aria-hidden="true"
                />
                <span>{{ timingLabel(job.preferredTiming) }}</span>
              </li>
              <li
                v-if="job.matchedPros !== undefined"
                class="inline-flex items-center gap-1.5 rounded-md bg-info/10 px-2 py-1 text-info ring-1 ring-inset ring-info/15"
              >
                <UIcon
                  name="i-lucide-users"
                  class="size-3.5"
                  aria-hidden="true"
                />
                <span>{{ job.matchedPros }} pros</span>
              </li>
            </ul>

            <div v-if="(props.allowCancel && ['active','quoted'].includes(job.status)) || (props.allowUndoCancel && canUndoCancel(job)) || (props.allowComplete && job.status === 'in_progress') || (props.allowReview && job.status === 'completed') || (props.allowCustomerReview && job.status === 'completed')" class="mt-4 flex flex-wrap items-center gap-2 border-t border-default pt-4">
              <UButton
                v-if="props.allowCancel && ['active','quoted'].includes(job.status)"
                label="Cancel job"
                size="xs"
                color="neutral"
                variant="outline"
                :loading="actionBusyId === job.id"
                :disabled="actionBusyId !== null"
                @click="requestCancelJob(job.id)"
              />
              <UButton
                v-if="props.allowUndoCancel && canUndoCancel(job)"
                label="Undo cancel"
                size="xs"
                color="primary"
                variant="soft"
                icon="i-lucide-undo-2"
                :loading="actionBusyId === job.id"
                :disabled="actionBusyId !== null"
                @click="undoCancel(job.id)"
              />
              <span v-if="props.allowUndoCancel && job.status === 'cancelled' && !canUndoCancel(job)" class="text-xs text-muted">Cancellation is final after 10 minutes.</span>
              <UButton
                v-if="props.allowComplete && job.status === 'in_progress'"
                label="Mark completed"
                size="xs"
                color="primary"
                variant="soft"
                :loading="actionBusyId === job.id"
                :disabled="actionBusyId !== null"
                @click="requestCompleteJob(job.id)"
              />
              <UButton
                v-if="props.allowReview && job.status === 'completed' && !reviewedJobIds.has(job.id)"
                label="Leave review"
                size="xs"
                color="primary"
                variant="outline"
                icon="i-lucide-star"
                @click="openReview(job.id, 'pro')"
              />
              <UBadge v-else-if="props.allowReview && job.status === 'completed' && reviewedJobIds.has(job.id)" color="success" variant="subtle" size="xs">Reviewed</UBadge>
              <UButton
                v-if="props.allowCustomerReview && job.status === 'completed' && !reviewedCustomerJobIds.has(job.id)"
                label="Rate customer"
                size="xs"
                color="primary"
                variant="outline"
                icon="i-lucide-star"
                @click="openReview(job.id, 'customer')"
              />
              <UBadge v-else-if="props.allowCustomerReview && job.status === 'completed' && reviewedCustomerJobIds.has(job.id)" color="success" variant="subtle" size="xs">Customer rated</UBadge>
              <UButton size="xs" color="neutral" variant="ghost" :label="timelineJobId === job.id ? 'Hide timeline' : 'Timeline'" icon="i-lucide-history" @click="toggleTimeline(job.id)" />
              <NuxtLink :to="`/support?category=dispute&jobId=${job.id}&subject=${encodeURIComponent('Issue with job: ' + job.title)}`" class="text-xs text-muted underline-offset-2 hover:underline">Report issue</NuxtLink>
            </div>

            <div v-if="(props.allowReview || props.allowCustomerReview) && reviewOpenJobId === job.id" class="mt-3 space-y-3 rounded-lg border border-default bg-elevated/30 p-3">
              <p class="text-sm font-medium text-highlighted">{{ reviewMode === 'customer' ? 'Rate this customer' : 'Rate this job' }}</p>
              <div class="flex flex-wrap gap-2">
                <UButton v-for="n in 5" :key="n" :label="String(n)" size="xs" :color="reviewRating >= n ? 'primary' : 'neutral'" :variant="reviewRating >= n ? 'soft' : 'outline'" @click="reviewRating = n" />
              </div>
              <UTextarea v-model="reviewComment" :rows="3" placeholder="How did it go? (optional)" class="w-full" />
              <div class="flex justify-end gap-2">
                <UButton label="Cancel" size="xs" color="neutral" variant="ghost" @click="reviewOpenJobId = null" />
                <UButton label="Submit review" size="xs" :loading="reviewBusy" @click="submitReview(job.id)" />
              </div>
            </div>

            <UAlert
              v-if="actionNotice && actionNotice.jobId === job.id"
              class="mt-3"
              :color="actionNotice.color"
              variant="subtle"
              :title="actionNotice.title"
            />

            <div v-if="timelineJobId === job.id" class="mt-3 rounded-lg border border-default bg-elevated/20 p-3">
              <p class="text-xs font-medium text-highlighted">Job timeline</p>
              <p v-if="timelineLoading === job.id" class="mt-2 text-xs text-muted">Loading timeline…</p>
              <ul v-else-if="(timeline[job.id] || []).length" class="mt-2 space-y-2">
                <li v-for="ev in (timeline[job.id] || [])" :key="ev.id" class="flex gap-2 text-xs">
                  <span class="mt-1 size-1.5 shrink-0 rounded-full bg-primary/70" />
                  <div class="min-w-0">
                    <p class="text-highlighted">{{ ev.note || ev.type }}<span v-if="ev.toStatus" class="text-muted"> → {{ ev.toStatus }}</span></p>
                    <p class="text-muted">{{ new Date(ev.createdAt).toLocaleString() }}<span v-if="ev.actorName"> · {{ ev.actorName }}</span></p>
                  </div>
                </li>
              </ul>
              <p v-else class="mt-2 text-xs text-muted">No timeline events yet for this job.</p>
            </div>

            <DashboardJobBookingPanel
              v-if="job.status === 'in_progress'"
              :job-id="job.id"
              :role="props.statusActionScope"
              :can-propose="props.statusActionScope === 'pro'"
            />

            <div v-if="$slots.actions" class="mt-4 border-t border-default pt-4">
              <slot name="actions" :job="job" />
            </div>
          </article>
        </UCard>
      </li>
    </ul>

    <div v-if="totalPages > 1" class="flex justify-center pt-2">
      <UPagination v-model:page="page" :total="total" :items-per-page="pageSize" />
    </div>

    <UModal :open="confirmCancelJobId !== null" title="Cancel this job?" @update:open="(v: boolean) => { if (!v) confirmCancelJobId = null }">
      <template #body>
        <div class="space-y-3">
          <p class="text-sm text-muted">Are you sure you want to cancel this job? You’ll be able to undo the cancellation for 10 minutes. After that, it can’t be reversed.</p>
          <div class="flex justify-end gap-2">
            <UButton label="Keep job" color="neutral" variant="ghost" @click="confirmCancelJobId = null" />
            <UButton label="Cancel job" color="error" :loading="confirmCancelJobId !== null && actionBusyId === confirmCancelJobId" @click="confirmCancelJobId && cancelJob(confirmCancelJobId)" />
          </div>
        </div>
      </template>
    </UModal>

    <UModal :open="confirmCompleteJobId !== null" title="Mark job as completed?" @update:open="(v: boolean) => { if (!v) confirmCompleteJobId = null }">
      <template #body>
        <div class="space-y-3">
          <p class="text-sm text-muted">Confirm that this job should be marked as completed. The job will only be fully completed after both parties confirm.</p>
          <div class="flex justify-end gap-2">
            <UButton label="Not yet" color="neutral" variant="ghost" @click="confirmCompleteJobId = null" />
            <UButton label="Confirm completion" color="primary" :loading="confirmCompleteJobId !== null && actionBusyId === confirmCompleteJobId" @click="confirmCompleteJobId && completeJob(confirmCompleteJobId)" />
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
