<script setup lang="ts">
import { categories } from '../../data/landing'

useSeoMeta({
  title: 'Service categories',
  description: 'Browse verified local pros by home service category, including plumbing, electrical, HVAC, landscaping, painting, roofing, cleaning, flooring, kitchen and bath, and more.',
})

const query = ref('')
const filteredCategories = computed(() => {
  const needle = query.value.trim().toLowerCase()
  return categories.filter(item => !needle || `${item.name} ${item.description}`.toLowerCase().includes(needle))
})
</script>

<template>
  <UContainer class="px-4 py-12 sm:px-6 md:py-16">
    <UPageHero
      headline="Browse and hire"
      title="Every trade. Verified. Nearby."
      description="Choose a category to compare verified pros, reviews, service areas, quotes, and availability. Category and location pages are built to help you find the right pro."
      class="mx-auto max-w-4xl"
    />

    <UInput v-model="query" name="category-search" placeholder="Search categories" icon="i-lucide-search" class="mx-auto mt-8 max-w-xl" />

    <UPageGrid class="mx-auto mt-10 max-w-6xl">
      <CategoryCard v-for="item in filteredCategories" :key="item.slug" :category="item" />
    </UPageGrid>

    <UEmpty
      v-if="!filteredCategories.length"
      icon="i-lucide-search-x"
      title="No categories match"
      description="Try “plumbing”, “outdoor”, “cleaning”, or clear your search."
      :actions="[{ label: 'Clear search', color: 'neutral', variant: 'outline', onClick: () => { query='' } }]"
      class="mt-8"
    />
  </UContainer>
</template>
