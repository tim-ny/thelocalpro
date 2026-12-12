<script setup lang="ts">
import { customerFeatures } from '../../data/landing'

const displayedFeatures = customerFeatures.slice(0, 4)
</script>

<template>
  <section id="features" class="section-padding border-t border-default">
    <UContainer>
      <LandingSectionHeading
        title="A simpler way to hire help."
        description="Verified pros. Clear quotes. Secure payments."
        align="center"
      />

      <div class="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <LandingFeatureCard v-for="feature in displayedFeatures" :key="feature.title" :feature="feature" />
      </div>
    </UContainer>
  </section>
</template>
