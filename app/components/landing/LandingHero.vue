<script setup lang="ts">
import { heroContent } from '../../data/landing'
</script>

<template>
  <section class="overflow-hidden border-b border-default">
    <UContainer class="section-padding pt-14 md:pt-20">
      <div class="mx-auto max-w-3xl text-center">
        <h1 class="text-balance text-4xl font-semibold tracking-tight text-highlighted sm:text-5xl lg:text-6xl lg:leading-[1.05]">
          Find verified local pros for anything around your home.
        </h1>
        <p class="mx-auto mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted">
          Clear quotes. Checked credentials. Secure payments. Find the right person, book confidently.
        </p>

        <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <UButton
            :to="heroContent.primaryCta.to"
            :label="heroContent.primaryCta.label"
            :icon="heroContent.primaryCta.icon"
            color="primary"
            size="xl"
          />
          <UButton
            :to="heroContent.secondaryCta.to"
            :label="heroContent.secondaryCta.label"
            :icon="heroContent.secondaryCta.icon"
            color="neutral"
            variant="ghost"
            size="xl"
          />
        </div>
      </div>

      <div class="mx-auto mt-12 max-w-5xl">
        <NuxtImg
          :src="heroContent.image"
          :alt="heroContent.imageAlt"
          width="1400"
          height="1100"
          sizes="sm:100vw lg:80vw"
          class="aspect-[4/3] w-full rounded-md object-cover sm:aspect-[16/9]"
          loading="eager"
          fetchpriority="high"
          preload
        />
      </div>
    </UContainer>
  </section>
</template>
