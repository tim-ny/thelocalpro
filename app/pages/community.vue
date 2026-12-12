<script setup lang="ts">
useSeoMeta({ title: 'Community and Q&A', description: 'Home-project questions and practical answers, community guidelines and verified-pro knowledge sharing.' })

const guidelines = [
  'Be kind, specific and helpful; no harassment and no discrimination.',
  'Don’t share private addresses, contact details, payment credentials and verification codes.',
  'Don’t claim a license, insurance and verification you don’t have.',
  'Separate safety-critical advice; call emergency services or a licensed professional when needed.',
  'No fabricated reviews, spam and pay-to-rank promotion.',
  'Report fraud, suspicious accounts and inappropriate content.',
]

const questions = [
  { label: 'What details should I include when asking for a quote?', content: 'Share the outcome, location and timing, photos when safe, measurements, existing conditions, access and budget range. Ask pros to clarify scope, materials, permits, exclusions and warranty.' },
  { label: 'Should I pick the lowest quote?', content: 'Not automatically. Compare scope, materials, warranty, timeline, inclusions and exclusions and verification. Clarify anything ambiguous before choosing.' },
  { label: 'What if hidden damage appears during work?', content: 'Pause and document it. Confirm scope and pricing changes in writing before extra work. Use in-app approvals and evidence; open support or a dispute if you can’t reach agreement.' },
  { label: 'Can I ask a verified pro a general home-maintenance question?', content: 'Community Q&A can collect general answers. For accurate diagnosis and work on a real home, share appropriate details and request a verified pro inspection; safety-critical issues need emergency or licensed help.' },
]
</script>

<template>
  <UContainer class="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
    <UPageHeader title="Community and Q&A" description="Ask practical home-project questions. Community answers aren’t a substitute for licensed diagnosis and verified job-specific quotes." />

    <UAccordion :items="questions" type="single" collapsible class="mt-8" />

    <section class="mt-12">
      <h2 class="text-xl font-semibold tracking-tight text-highlighted">Community guidelines</h2>
      <ul class="mt-4 space-y-2 rounded-md border border-default p-5 text-sm text-muted">
        <li v-for="guideline in guidelines" :key="guideline" class="flex gap-2"><UIcon name="i-lucide-check" class="mt-0.5 size-4 shrink-0 text-primary" />{{ guideline }}</li>
      </ul>
    </section>

    <UCard class="mt-8" variant="subtle">
      <h2 class="font-semibold text-highlighted">Ask a question</h2>
      <p class="mt-2 text-sm text-muted">Submit a concise question and project context. Community submissions will require moderation before publishing.</p>
      <UButton to="/contact" label="Contact support" class="mt-4" />
    </UCard>
  </UContainer>
</template>
