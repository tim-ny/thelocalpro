<script setup lang="ts">
useSeoMeta({ title: 'Guides and Insights', description: 'Practical home-service guides on scoping projects, comparing quotes, verified pros, reviews, payments, and preparing homes.' })

const articles = [
  {
    title: 'Write a scope a home pro can actually quote',
    readingTime: '6 min read',
    intro: 'Vague requests create vague quotes. Clear scope makes comparison fairer for customers and pros.',
    sections: [
      { title: 'Start with the outcome', body: 'Describe what isn’t working, what “done” looks like, where the work is, what’s already been tried and when you want it. Add photos and measurements when safe.' },
      { title: 'Separate repair from upgrades', body: 'Say whether you want the existing item repaired, replaced, removed and restored, or upgraded. Name any materials and finish preferences; mark what you want pros to recommend.' },
      { title: 'Name access and constraints', body: 'Share pets, parking, access hours, home occupancy, permits already filed, known damage, previous work and anything that affects safety or scheduling.' },
      { title: 'Ask every pro the same questions', body: 'Request itemized labor and materials, permits, disposal, cleanup, warranty, timeline, change-order process, insurance, exclusions and payment milestones.' },
    ],
  },
  {
    title: 'Compare quotes without missing hidden costs',
    readingTime: '5 min read',
    intro: 'The lowest headline number isn’t necessarily the lowest total price.',
    sections: [
      { title: 'Check what’s included', body: 'Confirm labor, parts, materials, fixtures, paint, flooring, permits, inspections, disposal, fees, restoration, cleanup and taxes. Separate optional upgrades from required work.' },
      { title: 'Compare warranties and scope', body: 'Check labor and material warranties, exclusions, what happens if hidden damage appears and whether the pro repairs their own work.' },
      { title: 'Review timeline and payment', body: 'Look for start dates, duration, inspections, delays, change orders, deposits, milestones, refunds and completion conditions.' },
      { title: 'Clarify exclusions', body: 'Ask what’s not included. If a pro assumes you’ll handle demolition, materials, patching, permits or follow-up trades, make that visible.' },
    ],
  },
  {
    title: 'Check verification and reviews before you book',
    readingTime: '4 min read',
    intro: 'Verified badges should have defined meaning; reviews should be tied to real completed work.',
    sections: [
      { title: 'Check trust badges', body: 'Look for what was checked: identity, license, insurance, background, service area and verified completion. Badges shouldn’t mean simply “paid advertising.”' },
      { title: 'Read reviews in context', body: 'Look for verified customers, verified jobs, photos and video, response and dispute history and both positive and negative patterns. Check recent reviews, not only a single rating.' },
      { title: 'Confirm the fit', body: 'Check trade and category match, location and travel, availability, response time, team experience and whether this pro handles jobs your size.' },
      { title: 'Protect payments', body: 'Use in-app escrow and milestones when available. Release payment only when agreed conditions are verified; keep communication and evidence in the job.' },
    ],
  },
]
</script>

<template>
  <UContainer class="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
    <UPageHeader title="Guides and insights" description="Practical, plain-language guidance for homeowners and property managers. Sample-free original content; no invented case studies." />

    <div class="mt-10 space-y-8">
      <UCard v-for="article in articles" :key="article.title" :ui="{ body: 'p-6 sm:p-8' }">
        <div class="flex flex-wrap items-center gap-2">
          <UBadge color="neutral" variant="subtle">{{ article.readingTime }}</UBadge>
        </div>
        <h2 class="mt-4 text-2xl font-semibold tracking-tight text-highlighted">{{ article.title }}</h2>
        <p class="mt-3 leading-relaxed text-muted">{{ article.intro }}</p>
        <section v-for="section in article.sections" :key="section.title" class="mt-6">
          <h3 class="font-semibold text-highlighted">{{ section.title }}</h3>
          <p class="mt-2 leading-relaxed text-muted">{{ section.body }}</p>
        </section>
      </UCard>
    </div>
  </UContainer>
</template>
