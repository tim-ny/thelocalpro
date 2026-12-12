<script setup lang="ts">
import { howItWorksSteps } from '../../data/landing'
</script>

<template>
  <section id="how-it-works" class="section-padding border-t border-default">
    <UContainer>
      <LandingSectionHeading title="Clear from start to finish." description="Post. Compare. Book. Pay + review." />

      <ol class="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <li v-for="step in howItWorksSteps" :key="step.number" class="border-t border-default pt-5">
          <p class="text-xs font-medium text-muted">{{ step.number }}</p>
          <h3 class="mt-2 font-semibold text-highlighted">{{ step.title }}</h3>
          <p class="mt-2 text-sm leading-relaxed text-muted">{{ step.description }}</p>
        </li>
      </ol>
    </UContainer>
  </section>
</template>
