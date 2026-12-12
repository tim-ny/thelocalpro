<script setup lang="ts">
import { pricingNote, pricingPlans } from '../../data/landing'
</script>

<template>
  <section id="pricing" class="section-padding border-t border-default bg-muted/40">
    <UContainer>
      <LandingSectionHeading
        eyebrow="Pricing for pros"
        title="Simple tiers. No pay-to-rank."
        description="Homeowners post and receive quotes for free. Pros choose a plan that fits; transaction fees apply on in-app payments."
        align="center"
      />

      <div class="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div
          v-for="plan in pricingPlans"
          :key="plan.name"
          class="panel panel-highlight relative flex flex-col p-7"
          :class="plan.popular ? 'border-primary/50 ring-1 ring-primary/30' : ''"
        >
          <UBadge v-if="plan.popular" color="primary" variant="subtle" class="absolute -top-3 left-1/2 -translate-x-1/2">
            Most popular
          </UBadge>

          <h3 class="text-lg font-semibold text-highlighted">{{ plan.name }}</h3>
          <p class="mt-1.5 text-sm text-muted">{{ plan.description }}</p>

          <p class="mt-6 flex items-baseline gap-1.5">
            <span class="text-4xl font-semibold tracking-tight text-highlighted">{{ plan.price }}</span>
            <span v-if="plan.priceSuffix" class="text-sm text-muted">{{ plan.priceSuffix }}</span>
          </p>

          <UButton
            :to="plan.cta.to"
            :label="plan.cta.label"
            :color="plan.popular ? 'primary' : 'neutral'"
            :variant="plan.popular ? 'solid' : 'outline'"
            block
            class="mt-6"
          />

          <ul class="mt-6 space-y-3 border-t border-default pt-6">
            <li v-for="feature in plan.features" :key="feature" class="flex items-start gap-2.5 text-sm text-muted">
              <UIcon name="i-lucide-check" class="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{{ feature }}</span>
            </li>
          </ul>
        </div>
      </div>

      <p class="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-muted">
        {{ pricingNote }}
      </p>
    </UContainer>
  </section>
</template>
