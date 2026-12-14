<script setup lang="ts">
import { proFeatures } from '../../data/landing'
import { unsplashUrl } from '../../utils/unsplash'

const proImage = unsplashUrl('1772442198624-4fc4d7281e89', 1200, 900)
const displayedFeatures = proFeatures.slice(0, 4)
</script>

<template>
  <section id="for-pros" class="section-padding border-b border-default bg-muted/10">
    <UContainer>
      <div class="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <LandingSectionHeading
            eyebrow="For professionals"
            title="Grow your business with better leads."
            description="Get matched to relevant local jobs, send clear quotes, and manage work from one place."
          />

          <ul class="mt-8 space-y-4">
            <li v-for="feature in displayedFeatures" :key="feature.title" class="flex items-start gap-3">
              <span class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <UIcon name="i-lucide-check" class="size-3.5" aria-hidden="true" />
              </span>
              <span class="text-sm leading-relaxed text-muted">{{ feature.title }}</span>
            </li>
          </ul>

          <div class="mt-8 flex flex-wrap gap-3">
            <UButton to="/for-pros" label="Join as a Pro" color="primary" size="lg" />
            <UButton to="/support" label="Learn more" color="neutral" variant="ghost" size="lg" />
          </div>
        </div>

        <div class="overflow-hidden rounded-2xl border border-default bg-muted/20">
          <NuxtImg
            :src="proImage"
            alt="Professional reviewing blueprints at a construction site"
            width="1200"
            height="900"
            sizes="sm:100vw lg:50vw"
            class="aspect-[4/3] w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </UContainer>
  </section>
</template>
