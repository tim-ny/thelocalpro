<script setup lang="ts">
import { categories } from '../data/landing'

definePageMeta({ middleware: 'auth' })

useSeoMeta({ title: 'Saved pros', description: 'Your saved verified local pros, service areas, reviews, and rebooking shortcuts.', robots: 'noindex, follow' })

const suggestions = categories.slice(0, 6)
</script>

<template>
  <UContainer class="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16">
    <UPageHeader title="Saved pros" description="Keep favorite verified pros, compare past work, and rebook quickly." />

    <UEmpty
      icon="i-lucide-heart"
      title="No saved pros yet"
      description="Browse verified pros, review their work, and save your favorites. Saved lists will sync to your customer account."
      :actions="[{ label: 'Find a pro', to: '/find-pros', icon: 'i-lucide-search' }]"
      class="mt-8"
    />

    <section class="mt-12">
      <h2 class="text-xl font-semibold tracking-tight text-highlighted">Start with a category</h2><p class="mt-1 text-sm text-muted">Find pros worth saving.</p>
      <UPageGrid class="mt-5">
        <UPageCard v-for="item in suggestions" :key="item.slug" :title="item.name" :description="item.description" :to="`/categories/${item.slug}`" />
      </UPageGrid>
    </section>
  </UContainer>
</template>
