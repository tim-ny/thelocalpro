<script setup lang="ts">
useSeoMeta({ title: 'About TheLocalPro', description: 'TheLocalPro connects homeowners and property managers with verified local pros for clear quotes, secure booking and payments, reliable work, and verified reviews.' })

const principles = [
  { title: 'Verified before matched', description: 'Licenses, insurance, identity and background checks are shown only when checked. No badge is used as marketing fluff.', icon: 'i-lucide-badge-check' },
  { title: 'Clear scope and clear pricing', description: 'Pros itemize labor, materials, permits, disposal, warranties, timeline and exclusions so customers can compare.', icon: 'i-lucide-scale' },
  { title: 'Fair matching', description: 'Jobs match relevance, trade, location, availability and reputation. Priority placement can’t pretend to mean better work.', icon: 'i-lucide-list-checks' },
  { title: 'Protection on both sides', description: 'Customers and pros need accurate scope, secure payments, communication, dispute resolution and verified completion.', icon: 'i-lucide-shield-check' },
  { title: 'Work close to home', description: 'Local tradespeople know local permits, weather, access and community standards. We make reliable local expertise easier to find.', icon: 'i-lucide-map-pin' },
  { title: 'Human and transparent', description: 'Features explain themselves. Samples are labeled. Claims aren’t presented as live results until they’re real.', icon: 'i-lucide-eye' },
]
</script>

<template>
  <UContainer class="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
    <UPageHero
      headline="About"
      title="Better home work starts with a verified match."
      description="TheLocalPro is a local-services marketplace for homeowners, renters, landlords and property managers. Post a job, get clear quotes from verified pros, book and pay securely, then track and review completed work."
      :links="[{ label: 'Find a pro', to: '/find-pros' }, { label: 'Service providers', to: '/for-pros', variant: 'outline', color: 'neutral' }]"
      class="mx-auto max-w-4xl"
    />

    <section class="mt-14" aria-labelledby="principles">
      <h2 id="principles" class="text-xl font-semibold tracking-tight text-highlighted">What we build for</h2><p class="mt-1 text-sm text-muted">Practical trust, not inflated claims.</p>
      <div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <UPageCard v-for="principle in principles" :key="principle.title" :title="principle.title" :description="principle.description">
          <template #leading><UIcon :name="principle.icon" class="size-5 text-primary" /></template>
        </UPageCard>
      </div>
    </section>

    <UCard class="mt-12" variant="subtle">
      <h2 class="text-xl font-semibold text-highlighted">Current product status</h2>
      <p class="mt-3 leading-relaxed text-muted">
        Customer registration and login, verified session infrastructure and a responsive customer dashboard are in development. Landing and public pages are ready.
        Pricing and testimonials shown for design preview are sample content. Service-provider registration, payments and full job execution aren’t complete.
      </p>
    </UCard>
  </UContainer>
</template>
