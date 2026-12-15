<script setup lang="ts">
import { categories } from '../../data/landing'

const displayedCategories = categories.slice(0, 6)
</script>

<template>
  <section id="categories" class="border-b border-default bg-default">
    <UContainer class="section-padding border-x border-default/60">
      <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <LandingSectionHeading
          eyebrow="Directory"
          title="Help for every corner of your home."
          description="Browse popular trades and connect directly with verified specialists."
        />
        <UButton
          to="/categories"
          label="All categories"
          color="neutral"
          variant="outline"
          trailing-icon="i-lucide-arrow-right"
          class="shrink-0 self-start"
        />
      </div>

      <div class="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <LandingCategoryCard
          v-for="category in displayedCategories"
          :key="category.slug"
          :category="category"
        />
      </div>
    </UContainer>
  </section>
</template>
