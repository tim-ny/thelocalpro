<script setup lang="ts">
import { trustSafety } from '../../data/landing'
import { unsplashUrl } from '../../utils/unsplash'

const displayedTrustSafety = trustSafety.slice(0, 4)
const trustImage = unsplashUrl('1600585154340-be6161a56a0c', 1200, 1400)
</script>

<template>
  <section id="trust-safety" class="section-padding border-b border-default">
    <UContainer>
      <div class="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div class="order-2 lg:order-1">
          <div class="overflow-hidden rounded-2xl border border-default bg-muted/20">
            <NuxtImg
              :src="trustImage"
              alt="Bright modern home exterior"
              width="1200"
              height="1400"
              sizes="sm:100vw lg:50vw"
              class="aspect-[4/5] w-full object-cover"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>

        <div class="order-1 lg:order-2">
          <LandingSectionHeading
            eyebrow="Trust & safety"
            title="Built for peace of mind."
            description="Every part of TheLocalPro is designed to help you hire safely and get work done right."
          />

          <div class="mt-8 space-y-5">
            <div v-for="item in displayedTrustSafety" :key="item.title" class="flex gap-4">
              <div class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-inset ring-primary/15">
                <UIcon :name="item.icon" class="size-5" aria-hidden="true" />
              </div>
              <div>
                <h3 class="text-sm font-semibold text-highlighted">{{ item.title }}</h3>
                <p class="mt-1 text-sm leading-relaxed text-muted">{{ item.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UContainer>
  </section>
</template>
