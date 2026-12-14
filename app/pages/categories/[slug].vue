<script setup lang="ts">
import { categories } from '../../data/landing'

const route = useRoute()
const slug = String(route.params.slug || '')
const category = categories.find(item => item.slug === slug)

if (!category) {
  throw createError({ statusCode: 404, statusMessage: 'Category not found', fatal: true })
}

const related = categories.filter(item => item.slug !== category.slug).slice(0, 4)

useSeoMeta({
  title: `${category.name} pros`,
  description: `Find verified local ${category.name.toLowerCase()} pros. Compare quotes, reviews, insurance, licenses, service areas, and availability. ${category.description}`,
  ogTitle: `${category.name} pros · TheLocalPro`,
  ogDescription: category.description,
  ogImage: category.image,
})

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: `${category.name} services`,
        description: category.description,
        serviceType: category.name,
      }),
    },
  ],
})
</script>

<template>
  <UContainer class="px-4 py-12 sm:px-6 md:py-16">
    <UPageHero
      :headline="category.name"
      :title="`Find verified ${category.name.toLowerCase()} pros near you.`"
      :description="category.description"
      :links="[
        { label: 'Find pros', to: `/find-pros`, icon: 'i-lucide-search', color: 'primary' },
        { label: 'Post a job', to: '/post-job', variant: 'outline', color: 'neutral' },
      ]"
      orientation="horizontal"
      class="mx-auto max-w-5xl"
    >
      <NuxtImg
        :src="category.image"
        :alt="category.imageAlt"
        width="800"
        height="600"
        sizes="sm:100vw lg:50vw"
        class="aspect-[4/3] w-full rounded-md object-cover"
        loading="eager"
        fetchpriority="high"
        decoding="async"
      />
    </UPageHero>

    <section class="mx-auto mt-12 max-w-5xl" aria-labelledby="what-to-check">
      <h2 id="what-to-check" class="text-xl font-semibold tracking-tight text-highlighted">What to check before booking</h2>
      <ul class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <li
v-for="check in [
          'Confirm the pro covers your location',
          'Match scope, timeline, budget, and materials',
          'Check license and insurance badges',
          'Read verified reviews and completed-job proof',
          'Clarify permits, disposal, warranties, and exclusions',
          'Agree on payment milestones and dispute steps',
        ]" :key="check" class="flex items-start gap-3 rounded-md border border-default p-4 text-sm text-muted">
          <UIcon name="i-lucide-check-circle" class="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          {{ check }}
        </li>
      </ul>
    </section>

    <UCard class="mx-auto mt-10 max-w-5xl" variant="subtle">
      <h2 class="font-semibold text-highlighted">Not sure you picked the right category?</h2>
      <p class="mt-2 text-sm text-muted">Post your project with photos. TheLocalPro can help categorize it and match the right verified pros.</p>
      <UButton to="/post-job" label="Post a job" class="mt-4" />
    </UCard>

    <section class="mx-auto mt-12 max-w-5xl">
      <h2 class="text-xl font-semibold tracking-tight text-highlighted">Related categories</h2>
      <UPageGrid class="mt-5">
        <CategoryCard v-for="item in related" :key="item.slug" :category="item" />
      </UPageGrid>
    </section>
  </UContainer>
</template>
