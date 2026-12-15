<script setup lang="ts">
import { proFeatures } from '../data/landing'

useSeoMeta({
  title: 'For service providers',
  description: 'Grow your trade business with verified profiles, matched leads, clear quotes, scheduling, invoicing, payments, CRM, analytics, and teams.',
})

const requirements = [
  'Valid trade license where required',
  'Proof of liability insurance',
  'Workers’ compensation coverage where applicable',
  'Background checks for owners and team',
  'KYC identity verification',
  'Service area and accurate trade categories',
]

const steps = [
  { title: 'Create a verified profile', description: 'Share your trades, service area, licenses, insurance, portfolio, and availability.' },
  { title: 'Receive matched leads', description: 'Get relevant jobs filtered by trade, location, scope, budget, and timing—not pay-to-rank.' },
  { title: 'Send clear proposals', description: 'Itemize labor, materials, permits, disposal, warranty, timeline, and exclusions.' },
  { title: 'Run the job and get paid', description: 'Schedule, track verified progress, request payments, invoice, and manage milestones.' },
  { title: 'Build reputation', description: 'Completed verified jobs earn reviews, badges, rebooking, and referrals.' },
]

const liveFeed = [
  { job: '200A Main Panel Upgrade', metro: 'Seattle · 3.4 mi', budget: '$2,400', photos: '4 photos', status: 'Open for quotes' },
  { job: 'Tankless Water Heater Install', metro: 'Bellevue · 6.1 mi', budget: '$3,100', photos: '3 photos', status: '2 quotes in' },
  { job: 'Kitchen Recessed Lighting (10 cans)', metro: 'Fremont · 2.2 mi', budget: '$1,450', photos: '5 photos', status: 'Open for quotes' },
]

const highlights = proFeatures.slice(0, 6)
</script>

<template>
  <div class="bg-default">
    <!-- Hero with Live Lead Feed Workspace -->
    <section class="relative overflow-hidden border-b border-default">
      <div class="attio-grid-bg attio-mask-radial pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
      <UContainer class="relative border-x border-default/60 py-12 md:py-16">
        <div class="grid items-center gap-10 lg:grid-cols-12">
          <div class="lg:col-span-6">
            <p class="inline-flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-widest text-primary">
              <span class="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              For Verified Local Pros
            </p>
            <h1 class="mt-3 text-balance text-3xl font-semibold tracking-[-0.03em] text-highlighted sm:text-5xl">
              Fill your calendar with qualified work.
            </h1>
            <p class="mt-4 text-pretty text-base leading-relaxed text-muted sm:text-lg">
              Pick scoped homeowner jobs in your radius, send itemized quotes in minutes, and get paid on schedule with milestone escrow.
            </p>
            <div class="mt-7 flex flex-wrap gap-3">
              <UButton
                to="/pro/register"
                label="Join as a Pro"
                icon="i-lucide-arrow-right"
                trailing
                color="primary"
                variant="solid"
                size="lg"
              />
              <UButton
                to="/pricing"
                label="View Pro Pricing"
                color="neutral"
                variant="outline"
                size="lg"
                class="bg-default"
              />
            </div>
          </div>

          <!-- Live Lead Queue Preview -->
          <div class="lg:col-span-6">
            <div class="panel overflow-hidden border border-default bg-default">
              <div class="flex items-center justify-between border-b border-default bg-muted/30 px-4 py-2.5">
                <span class="font-mono text-xs font-medium text-highlighted">Incoming Scoped Jobs</span>
                <span class="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                  <span class="size-1.5 rounded-full bg-current" aria-hidden="true" />
                  Live territory feed
                </span>
              </div>
              <div class="divide-y divide-default">
                <div v-for="item in liveFeed" :key="item.job" class="flex items-center justify-between gap-4 px-4 py-3.5">
                  <div class="min-w-0">
                    <p class="truncate text-sm font-medium text-highlighted">{{ item.job }}</p>
                    <p class="mt-0.5 font-mono text-xs text-muted">{{ item.metro }} · {{ item.photos }}</p>
                  </div>
                  <div class="shrink-0 text-right">
                    <p class="font-mono text-sm font-semibold text-highlighted">{{ item.budget }}</p>
                    <p class="font-mono text-[11px] text-primary">{{ item.status }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </UContainer>
    </section>

    <!-- Tools Grid -->
    <section class="border-b border-default">
      <UContainer class="section-padding border-x border-default/60">
        <LandingSectionHeading
          eyebrow="Pro Workspace"
          title="Tools to win and run better jobs."
          description="Simple pricing, clear customer scope, and zero pay-to-rank matching."
        />
        <div class="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="feature in highlights"
            :key="feature.title"
            class="rounded-xl border border-default bg-default p-6"
          >
            <div class="flex size-9 items-center justify-center rounded-lg border border-default bg-muted/40 text-primary">
              <UIcon :name="feature.icon" class="size-4" aria-hidden="true" />
            </div>
            <h3 class="mt-4 text-sm font-semibold text-highlighted">{{ feature.title }}</h3>
            <p class="mt-1.5 text-xs leading-relaxed text-muted">{{ feature.description }}</p>
          </div>
        </div>
      </UContainer>
    </section>

    <!-- 5-Step Process -->
    <section class="border-b border-default">
      <UContainer class="section-padding border-x border-default/60">
        <LandingSectionHeading
          eyebrow="Onboarding"
          title="How pros work on TheLocalPro."
        />
        <ol class="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-default bg-default md:grid-cols-5">
          <li v-for="(step, index) in steps" :key="step.title" class="bg-default p-5">
            <p class="font-mono text-xs font-semibold text-primary">0{{ index + 1 }}</p>
            <h3 class="mt-3 text-sm font-semibold text-highlighted">{{ step.title }}</h3>
            <p class="mt-2 text-xs leading-relaxed text-muted">{{ step.description }}</p>
          </li>
        </ol>
      </UContainer>
    </section>

    <!-- Verification Checklist -->
    <section class="border-b border-default">
      <UContainer class="section-padding border-x border-default/60">
        <LandingSectionHeading
          eyebrow="Standards"
          title="What we verify."
          description="Requirements vary by trade and location. Nothing is shown as verified until checks are complete."
        />
        <ul class="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <li
            v-for="requirement in requirements"
            :key="requirement"
            class="flex items-start gap-3 rounded-xl border border-default bg-default p-4 text-xs leading-relaxed text-default/90"
          >
            <UIcon name="i-lucide-shield-check" class="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{{ requirement }}</span>
          </li>
        </ul>
      </UContainer>
    </section>

    <LandingPricingSection />
  </div>
</template>
