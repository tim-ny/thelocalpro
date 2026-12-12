<script setup lang="ts">
import { faqs } from '../../data/landing'

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(faq => ({
    '@type': 'Question',
    name: faq.label,
    acceptedAnswer: { '@type': 'Answer', text: faq.content },
  })),
}

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify(faqSchema),
    },
  ],
})
</script>

<template>
  <section id="faq" class="section-padding border-t border-default bg-muted/40">
    <UContainer class="max-w-4xl">
      <LandingSectionHeading
        eyebrow="FAQ"
        title="Questions, answered."
        description="If something isn’t covered, our support team can help."
        align="center"
      />

      <UAccordion :items="faqs" type="single" collapsible class="mt-10" />
    </UContainer>
  </section>
</template>
