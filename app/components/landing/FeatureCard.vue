<script setup lang="ts">
import type { Feature } from '../../data/landing'

defineProps<{ feature: Feature }>()
</script>

<template>
  <UPageCard
    :title="feature.title"
    :description="feature.description"
    variant="subtle"
    class="h-full"
  >
    <template v-if="feature.icon" #leading>
      <UIcon
        :name="feature.icon"
        class="size-5 text-primary"
        aria-hidden="true"
      />
    </template>
  </UPageCard>
</template>
