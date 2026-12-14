<script setup lang="ts">
import { customerFeatures } from '../../data/landing'

const displayedFeatures = customerFeatures.slice(0, 4)
</script>

<template>
  <section id="features" class="section-padding border-b border-default bg-muted/10">
    <UContainer>
      <LandingSectionHeading
        eyebrow="Why TheLocalPro"
        title="Everything you need to hire with confidence."
        description="From finding the right pro to paying securely, every step is clear and protected."
        align="center"
      />

      <div class="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div
          v-for="feature in displayedFeatures"
          :key="feature.title"
          class="rounded-xl border border-default bg-default p-6 shadow-sm"
        >
          <div class="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
            <UIcon :name="feature.icon" class="size-5" aria-hidden="true" />
          </div>
          <h3 class="mt-4 text-base font-semibold text-highlighted">{{ feature.title }}</h3>
          <p class="mt-2 text-sm leading-relaxed text-muted">{{ feature.description }}</p>
        </div>
      </div>
    </UContainer>
  </section>
</template>
