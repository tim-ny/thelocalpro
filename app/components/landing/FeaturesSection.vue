<script setup lang="ts">
import { customerFeatures } from '../../data/landing'

const activeIndex = ref(0)
const features = customerFeatures.slice(0, 4)

const activeFeature = computed(() => features[activeIndex.value] ?? features[0])

const tabMeta = [
  {
    code: '01',
    short: 'Scope & Photos',
    caption: 'Photos + budget',
    bullets: ['Attach room photos and target budget once', 'Standardized scope so every pro quotes apples-to-apples', 'Zero spam calls — your phone stays private'],
  },
  {
    code: '02',
    short: 'Compare Quotes',
    caption: 'Side-by-side',
    bullets: ['Itemized labor, materials, and timeline breakdown', 'Side-by-side license and insurance badges', 'Direct messaging thread per pro'],
  },
  {
    code: '03',
    short: 'Verified Pros',
    caption: 'License checked',
    bullets: ['State trade licenses checked before onboarding', 'Active general liability insurance verified', 'Identity and background screening required'],
  },
  {
    code: '04',
    short: 'Escrow & Calendar',
    caption: 'Milestone pay',
    bullets: ['Funds held safely in milestone escrow', 'Release payment only when work is approved', 'Shared arrival windows and completion sign-off'],
  },
]
</script>

<template>
  <section id="features" class="border-b border-default bg-default">
    <UContainer class="section-padding border-x border-default/60">
      <LandingSectionHeading
        eyebrow="Platform"
        title="Everything you need to hire with confidence."
        description="From scoping your project to releasing final payment, every step lives in one structured workspace."
        align="center"
      />

      <!-- Interactive 4-Tab Capability Switcher -->
      <div
        class="mx-auto mt-10 grid max-w-5xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        role="tablist"
        aria-label="Platform capabilities"
      >
        <button
          v-for="(feature, idx) in features"
          :key="feature.title"
          type="button"
          role="tab"
          :aria-selected="activeIndex === idx"
          class="group relative flex items-center gap-3.5 overflow-hidden rounded-xl border p-3.5 text-left transition-all duration-200 cursor-pointer"
          :class="activeIndex === idx
            ? 'border-primary/40 bg-default shadow-sm ring-1 ring-primary/15'
            : 'border-default bg-muted/25 hover:border-accented hover:bg-default/80'"
          @click="activeIndex = idx"
        >
          <!-- Active top indicator bar -->
          <span
            class="absolute inset-x-0 top-0 h-0.5 transition-opacity duration-200"
            :class="activeIndex === idx ? 'bg-primary opacity-100' : 'opacity-0'"
            aria-hidden="true"
          />

          <span
            class="flex size-10 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200"
            :class="activeIndex === idx
              ? 'border-primary/25 bg-primary/10 text-primary'
              : 'border-default bg-default text-muted group-hover:text-highlighted'"
          >
            <UIcon :name="feature.icon" class="size-4.5" aria-hidden="true" />
          </span>

          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-2">
              <span
                class="truncate text-sm font-semibold transition-colors"
                :class="activeIndex === idx ? 'text-highlighted' : 'text-default group-hover:text-highlighted'"
              >
                {{ tabMeta[idx]?.short }}
              </span>
              <span
                class="text-[11px] font-medium tabular-nums"
                :class="activeIndex === idx ? 'text-primary' : 'text-muted'"
              >
                {{ tabMeta[idx]?.code }}
              </span>
            </div>
            <p class="mt-0.5 truncate text-xs text-muted">
              {{ tabMeta[idx]?.caption }}
            </p>
          </div>
        </button>
      </div>

      <!-- Split Interactive Walkthrough Canvas -->
      <div
        v-if="activeFeature"
        class="mx-auto mt-6 max-w-5xl overflow-hidden rounded-xl border border-default bg-default shadow-xs"
      >
        <div class="grid lg:grid-cols-12">
          <!-- Left: Explanation -->
          <div class="flex flex-col justify-between border-b border-default p-6 sm:p-8 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div>
              <div class="flex size-10 items-center justify-center rounded-lg border border-default bg-muted/40 text-primary">
                <UIcon :name="activeFeature.icon" class="size-5" aria-hidden="true" />
              </div>
              <h3 class="mt-5 text-xl font-semibold tracking-tight text-highlighted">
                {{ activeFeature.title }}
              </h3>
              <p class="mt-2.5 text-sm leading-relaxed text-muted">
                {{ activeFeature.description }}
              </p>

              <ul class="mt-6 space-y-2.5">
                <li
                  v-for="bullet in tabMeta[activeIndex]?.bullets"
                  :key="bullet"
                  class="flex items-start gap-2.5 text-sm text-default/90"
                >
                  <UIcon name="i-lucide-check" class="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{{ bullet }}</span>
                </li>
              </ul>
            </div>

            <div class="mt-8 border-t border-default pt-5">
              <NuxtLink
                to="/post-job"
                class="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                <span>Start a project</span>
                <UIcon name="i-lucide-arrow-right" class="size-4" aria-hidden="true" />
              </NuxtLink>
            </div>
          </div>

          <!-- Right: Live UI Preview Canvas -->
          <div class="attio-grid-bg bg-muted/20 p-6 sm:p-8 lg:col-span-7">
            <!-- Preview 0: Scope & Photos -->
            <div v-if="activeIndex === 0" class="rounded-xl border border-default bg-default p-5 shadow-xs">
              <div class="flex items-center justify-between border-b border-default pb-3">
                <span class="font-mono text-xs font-medium text-highlighted">Project Scope · Kitchen Lighting</span>
                <span class="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                  Ready for quotes
                </span>
              </div>
              <div class="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div class="rounded-lg border border-default bg-muted/20 p-3">
                  <p class="font-mono text-[10px] uppercase tracking-wider text-muted">Target Budget</p>
                  <p class="mt-1 font-mono text-sm font-semibold text-highlighted">$1,200 – $1,600</p>
                </div>
                <div class="rounded-lg border border-default bg-muted/20 p-3">
                  <p class="font-mono text-[10px] uppercase tracking-wider text-muted">Preferred Window</p>
                  <p class="mt-1 font-medium text-highlighted">Next Tue – Thu</p>
                </div>
              </div>
              <div class="mt-3 rounded-lg border border-dashed border-default p-3 text-xs text-muted">
                <div class="flex items-center gap-2 text-highlighted">
                  <UIcon name="i-lucide-image" class="size-4 text-primary" aria-hidden="true" />
                  <span class="font-medium">3 photos attached</span>
                  <span class="font-mono text-[11px] text-muted">· panel.jpg, ceiling-1.jpg, switch.jpg</span>
                </div>
              </div>
            </div>

            <!-- Preview 1: Compare Quotes -->
            <div v-else-if="activeIndex === 1" class="space-y-3">
              <div
                v-for="q in [
                  { name: 'Apex Electrical & Co.', price: '$1,380', parts: '$340 materials · $1,040 labor', badge: 'Best value' },
                  { name: 'Harbor Craft Builders', price: '$1,450', parts: '$360 materials · $1,090 labor', badge: 'Fastest start' },
                ]"
                :key="q.name"
                class="rounded-xl border border-default bg-default p-4 shadow-xs"
              >
                <div class="flex items-center justify-between gap-2">
                  <div>
                    <p class="text-sm font-semibold text-highlighted">{{ q.name }}</p>
                    <p class="mt-0.5 font-mono text-xs text-muted">{{ q.parts }}</p>
                  </div>
                  <div class="text-right">
                    <p class="font-mono text-base font-semibold text-highlighted">{{ q.price }}</p>
                    <span class="inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                      {{ q.badge }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Preview 2: Verified Pros -->
            <div v-else-if="activeIndex === 2" class="rounded-xl border border-default bg-default p-5 shadow-xs">
              <div class="flex items-center justify-between">
                <div>
                  <p class="font-semibold text-highlighted">Apex Electrical &amp; Co.</p>
                  <p class="font-mono text-xs text-muted">Verified since 2023 · Seattle Metro</p>
                </div>
                <span class="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  <UIcon name="i-lucide-shield-check" class="size-3.5" aria-hidden="true" />
                  All checks passed
                </span>
              </div>
              <div class="mt-4 divide-y divide-default rounded-lg border border-default text-xs">
                <div class="flex items-center justify-between px-3.5 py-2.5">
                  <span class="text-muted">State Trade License</span>
                  <span class="font-mono font-medium text-highlighted">#EL-48291 · Active</span>
                </div>
                <div class="flex items-center justify-between px-3.5 py-2.5">
                  <span class="text-muted">General Liability</span>
                  <span class="font-mono font-medium text-highlighted">$2,000,000 Policy</span>
                </div>
                <div class="flex items-center justify-between px-3.5 py-2.5">
                  <span class="text-muted">Background Screening</span>
                  <span class="font-mono font-medium text-emerald-600 dark:text-emerald-400">Verified</span>
                </div>
              </div>
            </div>

            <!-- Preview 3: Escrow & Calendar -->
            <div v-else class="rounded-xl border border-default bg-default p-5 shadow-xs">
              <div class="flex items-center justify-between border-b border-default pb-3">
                <span class="font-mono text-xs font-medium text-highlighted">Milestone Escrow · #LP-2048</span>
                <span class="font-mono text-xs font-semibold text-primary">$1,380.00 Protected</span>
              </div>
              <div class="mt-4 space-y-2.5 text-xs">
                <div class="flex items-center justify-between rounded-lg border border-default bg-muted/20 px-3.5 py-2.5">
                  <span class="font-medium text-highlighted">1. Deposit &amp; Materials</span>
                  <span class="font-mono text-emerald-600 dark:text-emerald-400">Funded · $450</span>
                </div>
                <div class="flex items-center justify-between rounded-lg border border-default bg-muted/20 px-3.5 py-2.5">
                  <span class="font-medium text-highlighted">2. Final Inspection &amp; Sign-off</span>
                  <span class="font-mono text-muted">Pending · $930</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UContainer>
  </section>
</template>
