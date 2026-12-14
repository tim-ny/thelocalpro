<script setup lang="ts">
import { howItWorksSteps } from '../../data/landing'
</script>

<template>
  <section id="how-it-works" class="section-padding border-b border-default">
    <UContainer>
      <div class="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-end lg:gap-16">
        <LandingSectionHeading
          eyebrow="How it works"
          title="From job post to job done."
          description="A simple process built around clarity, trust, and secure payments."
        />
        <p class="max-w-xl text-sm leading-relaxed text-muted lg:justify-self-end">
          Tell us what you need, review real quotes from verified pros, then book and pay with protection at every step.
        </p>
      </div>

      <ol class="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <li
          v-for="(step, index) in howItWorksSteps"
          :key="step.number"
          class="relative rounded-xl border border-default bg-default p-6"
        >
          <div class="flex items-center justify-between gap-4">
            <div class="flex size-10 items-center justify-center rounded-lg bg-muted/60 text-muted ring-1 ring-inset ring-default">
              <UIcon :name="step.icon" class="size-5" aria-hidden="true" />
            </div>
            <span class="text-xs font-semibold tracking-wide text-primary">0{{ index + 1 }}</span>
          </div>
          <h3 class="mt-5 text-base font-semibold text-highlighted">{{ step.title }}</h3>
          <p class="mt-2 text-sm leading-relaxed text-muted">{{ step.description }}</p>
        </li>
      </ol>
    </UContainer>
  </section>
</template>
