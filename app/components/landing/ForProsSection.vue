<script setup lang="ts">
import { proFeatures } from '../../data/landing'
import { unsplashUrl } from '../../utils/unsplash'

const proImage = unsplashUrl('1772442198624-4fc4d7281e89', 1200, 900)
const displayedFeatures = proFeatures.slice(0, 4)
</script>

<template>
  <section id="for-pros" class="section-padding border-t border-default">
    <UContainer>
      <div class="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <LandingSectionHeading
            title="More work. Less admin."
            description="Find relevant jobs, send clear quotes, manage scheduling + payments, build reputation."
          />

          <ul class="mt-6 space-y-3">
            <li v-for="feature in displayedFeatures" :key="feature.title" class="flex items-center gap-3 text-sm text-muted">
              <UIcon name="i-lucide-check" class="size-4 shrink-0 text-primary" aria-hidden="true" />
              {{ feature.title }}
            </li>
          </ul>

          <UButton to="/for-pros" label="Join as a Pro" color="primary" class="mt-7" />
        </div>

        <NuxtImg
          :src="proImage"
          alt="Man reviews blueprints at construction site"
          width="1200"
          height="900"
          sizes="sm:100vw lg:50vw"
          class="aspect-[4/3] w-full rounded-md object-cover"
          loading="lazy"
        />
      </div>
    </UContainer>
  </section>
</template>
