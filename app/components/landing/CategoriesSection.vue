<script setup lang="ts">
import { categories } from '../../data/landing'

const displayedCategories = categories.slice(0, 6)
</script>

<template>
  <section id="categories" class="section-padding border-b border-default bg-muted/10">
    <UContainer>
      <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <LandingSectionHeading
          eyebrow="Services"
          title="Help for every corner of your home."
          description="Browse popular categories and find the right pro for the job."
        />
        <UButton
          to="/categories"
          label="Browse all categories"
          color="neutral"
          variant="outline"
          trailing-icon="i-lucide-arrow-right"
          class="shrink-0 self-start"
        />
      </div>

      <div class="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <LandingCategoryCard v-for="category in displayedCategories" :key="category.slug" :category="category" />
      </div>
    </UContainer>
  </section>
</template>
