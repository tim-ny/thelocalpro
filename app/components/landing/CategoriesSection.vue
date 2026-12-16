<script setup lang="ts">
import { categories } from '../../data/landing'

const displayedCategories = categories.slice(0, 6)
</script>

<template>
  <section id="categories" class="border-b border-default bg-default">
    <UContainer class="section-padding border-x border-default/60">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-sm font-medium text-primary">Popular services</p>
          <h2 class="mt-3 text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">What do you need help with?</h2>
        </div>
        <UButton to="/categories" label="All categories" color="neutral" variant="outline" trailing-icon="i-lucide-arrow-right" class="shrink-0 self-start" />
      </div>

      <div class="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <LandingCategoryCard
          v-for="category in displayedCategories"
          :key="category.slug"
          :category="category"
        />
      </div>
    </UContainer>
  </section>
</template>
