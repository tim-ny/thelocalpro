<script setup lang="ts">
import { trustSafety } from '../../data/landing'

const displayedTrustSafety = trustSafety.slice(0, 4)
</script>

<template>
  <section id="trust-safety" class="section-padding border-t border-default">
    <UContainer>
      <LandingSectionHeading
        title="Built on verified work."
        description="Checked credentials, insurance, identity, protected payments + clear dispute paths."
      />

      <div class="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <UPageCard
          v-for="item in displayedTrustSafety"
          :key="item.title"
          :title="item.title"
          :description="item.description"
          variant="subtle"
        >
          <template #leading>
            <UIcon :name="item.icon" class="size-5 text-primary" aria-hidden="true" />
          </template>
        </UPageCard>
      </div>
    </UContainer>
  </section>
</template>
