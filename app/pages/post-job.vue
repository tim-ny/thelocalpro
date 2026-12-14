<script setup lang="ts">
definePageMeta({ middleware: ['post-job-guest'] })

useSeoMeta({ title: 'Post a job', description: 'Describe your home project, add details, set a budget, get clear quotes from verified local pros.' })

async function onPosted() { await navigateTo('/active-jobs') }
</script>

<template>
  <UContainer class="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
    <UPageHeader title="Post a job" description="Tell us what needs doing. Add photos if you have them, set a realistic budget, choose what “done” looks like." />

    <JobPostForm class="mt-6" @posted="onPosted" />

    <UCard class="mt-6" variant="subtle"><h2 class="font-semibold text-highlighted">Get quotes that are easy to compare</h2><ul class="mt-3 space-y-2 text-sm text-muted"><li>Ask each pro to separate labor, materials, permits, disposal, warranty, timeline, exclusions.</li><li>Check license + insurance badges, reviews, response time, service area.</li><li>Use in-app messaging to clarify scope before choosing.</li></ul></UCard>
  </UContainer>
</template>
