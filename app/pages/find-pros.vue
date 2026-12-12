<script setup lang="ts">
import { categories } from '../data/landing'

useSeoMeta({
  title: 'Find verified local pros',
  description: 'Search verified local pros by trade, location, rating, price, and availability. Get clear quotes for your home project.',
})

const query = ref('')
const location = ref('')
const category = ref('all')

const categoryOptions = [
  { label: 'All categories', value: 'all' },
  ...categories.map(item => ({ label: item.name, value: item.slug })),
]

const matchingCategories = computed(() => {
  const needle = query.value.trim().toLowerCase()
  return categories.filter((item) => {
    const categoryMatch = category.value === 'all' || item.slug === category.value
    const queryMatch =
      !needle ||
      `${item.name} ${item.description}`.toLowerCase().includes(needle)
    return categoryMatch && queryMatch
  })
})

const checks = [
  'License verification',
  'Insurance verification',
  'Background checks',
  'Verified reviews',
  'Clear scope and quote',
  'Secure payments',
]
</script>

<template>
  <UContainer class="px-4 py-12 sm:px-6 md:py-16">
    <UPageHero
      headline="Verified local pros"
      title="Find the right pro for the job."
      description="Compare verified pros, clear proposals, reviews, response time, service areas, and availability. Get more than one quote before you book."
      class="mx-auto max-w-4xl"
    />

    <UCard class="mx-auto mt-8 max-w-4xl" :ui="{ body: 'p-4 sm:p-5' }">
      <UForm class="grid grid-cols-1 gap-3 md:grid-cols-[1fr_1fr_12rem_auto]" @submit.prevent>
        <UFormField label="What do you need?">
          <UInput v-model="query" name="query" placeholder="e.g. leaking faucet, patio, repaint" icon="i-lucide-search" />
        </UFormField>
        <UFormField label="Location">
          <UInput v-model="location" name="location" placeholder="City, ZIP, or address" icon="i-lucide-map-pin" />
        </UFormField>
        <UFormField label="Category">
          <USelect v-model="category" name="category" :items="categoryOptions" value-key="value" />
        </UFormField>
        <UButton type="submit" label="Search pros" class="self-end" icon="i-lucide-search" />
      </UForm>
    </UCard>

    <section class="mx-auto mt-12 max-w-5xl" aria-labelledby="categories-heading">
      <div class="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 id="categories-heading" class="text-2xl font-semibold tracking-tight text-highlighted">Browse categories</h2>
          <p class="mt-1 text-sm text-muted">Start with a trade, then filter by location, budget, rating, and availability.</p>
        </div>
        <UButton to="/categories" label="All categories" variant="ghost" trailing-icon="i-lucide-arrow-right" />
      </div>

      <UPageGrid>
        <UPageCard
          v-for="item in matchingCategories"
          :key="item.slug"
          :title="item.name"
          :description="item.description"
          :to="`/categories/${item.slug}`"
          icon="i-lucide-arrow-right"
        >
          <template #leading>
            <UIcon :name="item.icon" class="size-5 text-primary" aria-hidden="true" />
          </template>
        </UPageCard>
      </UPageGrid>

      <UEmpty
        v-if="!matchingCategories.length"
        icon="i-lucide-search-x"
        title="No matching categories"
        description="Try a broader search or clear your filters."
        :actions="[{ label: 'Reset search', color: 'neutral', variant: 'outline', onClick: () => { query=''; category='all' } }]"
        class="mt-6"
      />
    </section>

    <section class="mx-auto mt-12 max-w-5xl" aria-labelledby="checks-heading">
      <h2 id="checks-heading" class="text-2xl font-semibold tracking-tight text-highlighted">What “verified” means</h2>
      <ul class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="check in checks" :key="check" class="flex items-center gap-3 rounded-md border border-default p-4 text-sm text-muted">
          <UIcon name="i-lucide-check-circle" class="size-4 shrink-0 text-primary" aria-hidden="true" />
          {{ check }}
        </li>
      </ul>
    </section>

    <UCard class="mx-auto mt-12 max-w-4xl" variant="subtle">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="font-semibold text-highlighted">Not sure what you need?</h2>
          <p class="mt-1 text-sm text-muted">Post a job with photos and a budget. We’ll help categorize it and match the right pros.</p>
        </div>
        <UButton to="/post-job" label="Post a job" icon="i-lucide-file-text" />
      </div>
    </UCard>
  </UContainer>
</template>
