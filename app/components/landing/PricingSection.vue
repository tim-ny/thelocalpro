<script setup lang="ts">
import { pricingNote, pricingPlans } from '../../data/landing'
</script>

<template>
  <section id="pricing" class="border-b border-default bg-default">
    <UContainer class="section-padding border-x border-default/60">
      <LandingSectionHeading
        eyebrow="Pricing for Pros"
        title="Simple tiers. No pay-to-rank."
        description="Homeowners post jobs and compare quotes for free. Service providers choose a plan that fits their crew."
        align="center"
      />

      <div class="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div
          v-for="plan in pricingPlans"
          :key="plan.name"
          class="relative flex flex-col justify-between rounded-xl border bg-default p-7 transition-shadow"
          :class="plan.popular ? 'border-primary/50 shadow-md ring-1 ring-primary/20' : 'border-default shadow-2xs'"
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-base font-semibold tracking-tight text-highlighted">{{ plan.name }}</h3>
              <span
                v-if="plan.popular"
                class="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary"
              >
                Most popular
              </span>
            </div>
            <p class="mt-2 text-sm text-muted">{{ plan.description }}</p>

            <p class="mt-6 flex items-baseline gap-1.5">
              <span class="font-mono text-4xl font-semibold tracking-tight text-highlighted">{{ plan.price }}</span>
              <span v-if="plan.priceSuffix" class="text-sm text-muted">{{ plan.priceSuffix }}</span>
            </p>

            <UButton
              :to="plan.cta.to"
              :label="plan.cta.label"
              :color="plan.popular ? 'primary' : 'neutral'"
              :variant="plan.popular ? 'solid' : 'outline'"
              block
              :ui="{ trailingIcon: 'ms-0' }"
              class="mt-6"
            />

            <ul class="mt-6 space-y-3 border-t border-default pt-6">
              <li v-for="feature in plan.features" :key="feature" class="flex items-start gap-2.5 text-sm text-muted">
                <UIcon name="i-lucide-check" class="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{{ feature }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <p class="mx-auto mt-8 max-w-3xl text-center font-mono text-xs leading-relaxed text-muted">
        {{ pricingNote }}
      </p>
    </UContainer>
  </section>
</template>
