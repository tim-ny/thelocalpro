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
  }>(),
  {
    jobs: () => [],
    pending: false,
    emptyIcon: 'i-lucide-inbox',
    actionTo: '/post-job',
    actionLabel: 'Post a job',
    actionClick: undefined,
  },
)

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
  { label: string; tone: string }
> = {
  active: { label: 'Live', tone: 'text-success' },
  quoted: { label: 'Quoted', tone: 'text-info' },
  in_progress: { label: 'In progress', tone: 'text-warning' },
  completed: { label: 'Completed', tone: 'text-success' },
  cancelled: { label: 'Cancelled', tone: 'text-muted' },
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
  if (job.budgetMinCents === null && job.budgetMaxCents === null)
    return 'Flexible'
  if (job.budgetMinCents !== null && job.budgetMaxCents !== null)
    return `${formatMoney(job.budgetMinCents)}–${formatMoney(job.budgetMaxCents)}`
  return formatMoney(job.budgetMinCents ?? job.budgetMaxCents) || 'Flexible'
}
function postedLabel(value: string): string {
  const days = Math.floor((Date.now() - new Date(value).getTime()) / 86_400_000)
  if (days <= 0) return 'Today'
  if (days === 1) return '1d ago'
  if (days < 7) return `${days}d ago`
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(value))
}
</script>

<template>
  <div v-if="props.pending" class="space-y-3">
    <UCard
      v-for="n in 3"
      :key="n"
      variant="outline"
      :ui="{ body: 'p-4 sm:p-5' }"
      ><USkeleton class="h-32 w-full"
    /></UCard>
  </div>

  <UCard v-else-if="!props.jobs?.length" variant="outline">
    <UEmpty
      :icon="props.emptyIcon"
      :title="`No ${props.title.toLowerCase()} yet`"
      :description="props.emptyDescription"
      :actions="emptyActions"
    />
  </UCard>

  <ul v-else class="space-y-3">
    <li v-for="job in props.jobs" :key="job.id">
      <UCard variant="outline" :ui="{ body: 'p-4 sm:p-5' }">
        <article>
          <!-- Location + freshness are the scan anchors. -->
          <div
            class="flex flex-wrap items-start justify-between gap-x-4 gap-y-2"
          >
            <div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <p
                class="inline-flex min-w-0 items-center gap-1.5 text-sm font-medium text-highlighted"
              >
                <UIcon
                  name="i-lucide-map-pin"
                  class="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span class="truncate">{{
                  shortLocation(job.location) || 'Location to confirm'
                }}</span>
              </p>
              <p
                v-if="categoryName(job.categorySlug)"
                class="inline-flex items-center gap-1 text-xs text-muted"
              >
                <span aria-hidden="true">·</span>
                <UIcon
                  :name="categoryIcon(job.categorySlug)"
                  class="size-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{{ categoryName(job.categorySlug) }}</span>
              </p>
            </div>

            <div class="flex shrink-0 items-center gap-2">
              <span
                class="inline-flex items-center gap-1.5 text-xs font-medium"
                :class="statusFor(job).tone"
              >
                <span
                  class="size-1.5 rounded-full bg-current"
                  aria-hidden="true"
                />
                {{ statusFor(job).label }}
              </span>
              <span
                class="inline-flex items-center gap-1.5 rounded-full border border-default bg-elevated px-2.5 py-0.5 text-xs font-medium text-highlighted"
              >
                <UIcon
                  name="i-lucide-clock"
                  class="size-3"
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

          <ul class="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <li
              class="inline-flex items-center gap-1.5 rounded-md border border-default bg-elevated px-2 py-1 font-medium text-highlighted"
            >
              <UIcon
                name="i-lucide-badge-dollar-sign"
                class="size-3.5 text-primary"
                aria-hidden="true"
              />
              <span>{{ budget(job) }}</span>
            </li>
            <li
              v-if="timingLabel(job.preferredTiming)"
              class="inline-flex items-center gap-1.5 rounded-md border border-default px-2 py-1 text-muted"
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
              class="inline-flex items-center gap-1.5 rounded-md border border-default px-2 py-1 text-muted"
            >
              <UIcon
                name="i-lucide-users"
                class="size-3.5"
                aria-hidden="true"
              />
              <span>{{ job.matchedPros }} pros</span>
            </li>
          </ul>
        </article>
      </UCard>
    </li>
  </ul>
</template>
