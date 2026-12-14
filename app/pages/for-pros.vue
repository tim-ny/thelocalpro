<script setup lang="ts">
import { proFeatures, pricingPlans } from '../data/landing'
import { unsplashUrl } from '../utils/unsplash'

useSeoMeta({
  title: 'For service providers',
  description: 'Grow your trade business with verified profiles, matched leads, clear quotes, scheduling, invoicing, payments, CRM, analytics, and teams.',
})

const heroImage = unsplashUrl('1772442198624-4fc4d7281e89', 1200, 900)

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

const highlights = proFeatures.slice(0, 9)
</script>

<template>
  <UContainer class="px-4 py-12 sm:px-6 md:py-16">
    <UPageHero
      headline="For verified local pros"
      title="Fill your calendar with qualified work."
      description="Find better jobs, quote faster, manage scheduling and payments, and grow your trade business on a calm platform built for pros."
      :links="[
        { label: 'Join as a Pro', to: '/contact', icon: 'i-lucide-arrow-right', color: 'primary' },
        { label: 'See pro pricing', to: '/for-pros', variant: 'outline', color: 'neutral' },
      ]"
      orientation="horizontal"
      class="mx-auto max-w-5xl"
    >
      <NuxtImg
        :src="heroImage"
        alt="Man reviews blueprints at construction site"
        width="1200"
        height="900"
        sizes="sm:100vw lg:50vw"
        class="aspect-[4/3] w-full rounded-md object-cover"
        loading="eager"
        fetchpriority="high"
        preload
      />
    </UPageHero>

    <UAlert
      class="mx-auto mt-8 max-w-5xl"
      icon="i-lucide-info"
      title="Service-provider registration is coming later"
      description="Customer accounts are available today. Pro onboarding will include license and insurance review, background checks, service areas, payouts, and team setup."
      color="neutral"
      variant="subtle"
    />

    <section class="mx-auto mt-12 max-w-5xl" aria-labelledby="pro-features">
      <h2 id="pro-features" class="text-xl font-semibold tracking-tight text-highlighted">Tools to win and run better jobs</h2><p class="mt-1 text-sm text-muted">Simple pricing, clear customer scope, and no pay-to-rank matching.</p>
      <UPageGrid class="mt-6">
        <UPageFeature v-for="feature in highlights" :key="feature.title" :title="feature.title" :description="feature.description" :icon="feature.icon" />
      </UPageGrid>
    </section>

    <section class="mx-auto mt-12 max-w-5xl" aria-labelledby="pro-process">
      <h2 id="pro-process" class="text-xl font-semibold tracking-tight text-highlighted">How it works</h2>
      <ol class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-5">
        <li v-for="(step, index) in steps" :key="step.title" class="rounded-md border border-default p-4">
          <p class="text-sm font-medium text-primary">{{ index + 1 }}</p>
          <h3 class="mt-2 font-semibold text-highlighted">{{ step.title }}</h3>
          <p class="mt-2 text-sm leading-relaxed text-muted">{{ step.description }}</p>
        </li>
      </ol>
    </section>

    <section class="mx-auto mt-12 max-w-5xl" aria-labelledby="requirements">
      <h2 id="requirements" class="text-xl font-semibold tracking-tight text-highlighted">What we verify</h2><p class="mt-1 text-sm text-muted">Requirements vary by trade and location. Nothing is shown as verified until checks are complete.</p>
      <ul class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <li v-for="requirement in requirements" :key="requirement" class="flex items-start gap-3 rounded-md border border-default p-4 text-sm text-muted">
          <UIcon name="i-lucide-shield-check" class="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          {{ requirement }}
        </li>
      </ul>
    </section>

    <section class="mx-auto mt-12 max-w-5xl">
      <h2 class="text-xl font-semibold tracking-tight text-highlighted">Sample pro tiers</h2><p class="mt-1 text-sm text-muted">Illustrative design preview; final pro pricing and lead-fee terms aren’t published.</p>
      <div class="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <UCard v-for="plan in pricingPlans" :key="plan.name">
          <h3 class="font-semibold text-highlighted">{{ plan.name }}</h3>
          <p class="mt-2 text-2xl font-semibold">{{ plan.price }}<span class="text-sm text-muted">{{ plan.priceSuffix }}</span></p>
          <p class="mt-2 text-sm text-muted">{{ plan.description }}</p>
          <ul class="mt-4 space-y-2 text-sm text-muted">
            <li v-for="feature in plan.features.slice(0, 5)" :key="feature" class="flex gap-2"><UIcon name="i-lucide-check" class="mt-0.5 size-4 shrink-0 text-primary" />{{ feature }}</li>
          </ul>
        </UCard>
      </div>
    </section>
  </UContainer>
</template>
