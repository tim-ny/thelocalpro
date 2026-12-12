<script setup lang="ts">
import { categories } from '../../data/landing'

const displayedCategories = categories.slice(0, 6)
</script>

<template>
  <section id="categories" class="section-padding border-t border-default">
    <UContainer>
      <div class="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <LandingSectionHeading
            title="Verified help for everyday work."
          description="Plumbing, electrical, HVAC, landscaping, painting, roofing + more."
        />
        <UButton
          to="/categories"
          label="Browse all categories"
          color="neutral"
          variant="outline"
          trailing-icon="i-lucide-arrow-right"
          class="shrink-0"
        />
      </div>

      <div class="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <LandingCategoryCard v-for="category in displayedCategories" :key="category.slug" :category="category" />
      </div>
    </UContainer>
  </section>
</template>
