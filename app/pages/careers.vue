<script setup lang="ts">
useSeoMeta({ title: 'Careers', description: 'Help build a calmer, fairer marketplace for homeowners and verified local pros. Engineering, design, trust and safety, operations, support and partnerships.' })

const values = [
  { title: 'Build trust, not theater', description: 'Show real states and verified facts. Don’t invent traction, testimonials and badges.' },
  { title: 'Care for both sides', description: 'Customers need accurate scope and protection; pros need fair leads, fast pay and respect.' },
  { title: 'Simple > clever', description: 'Clear interfaces, responsive layouts, accessible contrast and honest error states.' },
  { title: 'Steward sensitive data', description: 'Least access, secure sessions and passwords, privacy-minded data, careful logs and retention.' },
]
</script>

<template>
  <UContainer class="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
    <UPageHero headline="Careers" title="Build better home services." description="We want teammates who care about craftsmanship, inclusive design, privacy, fair marketplaces and reliable software." class="mx-auto max-w-4xl" />

    <section class="mt-12">
      <h2 class="text-xl font-semibold tracking-tight text-highlighted">What we value</h2>
      <UPageGrid class="mt-5">
        <UPageCard v-for="value in values" :key="value.title" :title="value.title" :description="value.description" />
      </UPageGrid>
    </section>

    <section class="mt-12">
      <h2 class="text-xl font-semibold tracking-tight text-highlighted">Open roles</h2><p class="mt-1 text-sm text-muted">No unlisted roles or invented openings.</p>
      <UEmpty icon="i-lucide-briefcase" title="No current openings listed" description="Check back as roles are published. In the meantime, share your interest and relevant work samples." class="mt-5" />
    </section>

    <UCard class="mt-8" variant="subtle">
      <h2 class="font-semibold text-highlighted">Interested?</h2>
      <p class="mt-2 text-sm leading-relaxed text-muted">Send a concise note about your experience and what you’d like to build. Don’t send passwords, private keys and sensitive personal documents.</p>
      <UButton to="/contact" label="Contact us" class="mt-4" />
    </UCard>
  </UContainer>
</template>
