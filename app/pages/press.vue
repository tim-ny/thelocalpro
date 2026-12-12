<script setup lang="ts">
import { siteConfig } from '../data/landing'

useSeoMeta({ title: 'Press and Brand', description: 'TheLocalPro press kit, company description, brand name, contact, and factual product status.' })

const boilerplate =
  'TheLocalPro is a local-services marketplace helping customers find verified pros, compare clear quotes, book work, pay securely and review completed jobs. Service-provider tools include matched leads, quoting, scheduling, invoicing, CRM and analytics.'

const facts = [
  { title: 'Name', description: 'TheLocalPro — capitalized as one word; T, L, P capitals.' },
  { title: 'Category', description: 'Local-services marketplace and home-services SaaS' },
  { title: 'Customer promise', description: 'Find verified local pros. Get clear quotes. Book with confidence.' },
  { title: 'Current status', description: 'Public landing and customer auth/active-jobs foundation; not all marketplace and payment features are live.' },
]
</script>

<template>
  <UContainer class="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
    <UPageHeader title="Press and brand" description="Product background, naming, contact and brand assets. Don’t imply traction, partnerships and features that aren’t published." />

    <div class="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
      <UCard v-for="fact in facts" :key="fact.title"><h2 class="font-semibold">{{ fact.title }}</h2><p class="mt-2 text-sm text-muted">{{ fact.description }}</p></UCard>
    </div>

    <UCard class="mt-6">
      <h2 class="font-semibold text-highlighted">Company boilerplate</h2>
      <p class="mt-3 leading-relaxed text-muted">{{ boilerplate }}</p>
    </UCard>

    <UCard class="mt-6">
      <h2 class="font-semibold text-highlighted">Brand assets</h2>
      <div class="mt-4 flex items-center gap-4 rounded-md border border-default p-5">
        <AppMark size="md" />
        <a href="/icons/icon.svg" download="TheLocalPro-icon.svg" class="text-sm text-primary hover:underline">Download app icon SVG</a>
      </div>
      <p class="mt-3 text-sm text-muted">Do not imply affiliation, endorsement and sponsorship. Final legal and trademark guidance must be reviewed before launch.</p>
    </UCard>

    <UCard class="mt-6" variant="subtle">
      <h2 class="font-semibold">Press contact</h2>
      <a :href="`mailto:${siteConfig.supportEmail}?subject=Press%20inquiry`" class="mt-3 block text-sm text-primary hover:underline">{{ siteConfig.supportEmail }}</a>
      <UButton to="/contact" label="Send press inquiry" class="mt-4" />
    </UCard>
  </UContainer>
</template>
