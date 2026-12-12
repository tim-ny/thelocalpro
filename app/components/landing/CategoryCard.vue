<script setup lang="ts">
import type { Category } from '../../data/landing'

defineProps<{ category: Category }>()
</script>

<template>
  <UPageCard
    :title="category.name"
    :description="category.description"
    :to="`/categories/${category.slug}`"
    variant="subtle"
    class="h-full"
  >
    <template #leading>
      <UIcon :name="category.icon" class="size-5 text-primary" aria-hidden="true" />
    </template>
  </UPageCard>
</template>
