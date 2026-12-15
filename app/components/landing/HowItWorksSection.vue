<script setup lang="ts">
import { howItWorksSteps } from '../../data/landing'
</script>

<template>
  <section id="how-it-works" class="border-b border-default bg-default">
    <UContainer class="section-padding border-x border-default/60">
      <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
        <LandingSectionHeading
          eyebrow="Workflow"
          title="From job post to job done."
          description="A predictable four-step sequence built around clear scope, verified pros, and protected payments."
        />
        <div class="flex flex-wrap items-center gap-3 lg:justify-self-end">
          <UButton
            to="/post-job"
            label="Post a Job"
            color="primary"
            variant="solid"
            size="md"
          />
          <UButton
            to="/find-pros"
            label="Browse Pros"
            color="neutral"
            variant="outline"
            size="md"
          />
        </div>
      </div>

      <!-- Attio-style 1px hairline-divided 4-column matrix -->
      <ol class="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-default bg-default sm:grid-cols-2 xl:grid-cols-4">
        <li
          v-for="(step, index) in howItWorksSteps"
          :key="step.number"
          class="relative flex flex-col justify-between bg-default p-6 transition-colors hover:bg-muted/20"
        >
          <div>
            <div class="flex items-center justify-between gap-4">
              <span class="font-mono text-xs font-semibold tracking-wider text-primary">
                0{{ index + 1 }}
              </span>
              <div class="flex size-8 items-center justify-center rounded-md border border-default bg-muted/40 text-muted">
                <UIcon :name="step.icon" class="size-4" aria-hidden="true" />
              </div>
            </div>
            <h3 class="mt-6 text-base font-semibold tracking-tight text-highlighted">
              {{ step.title }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-muted">
              {{ step.description }}
            </p>
          </div>
          <div class="mt-6 border-t border-default/60 pt-3 font-mono text-[11px] text-muted">
            Step 0{{ index + 1 }} / 04
          </div>
        </li>
      </ol>
    </UContainer>
  </section>
</template>
