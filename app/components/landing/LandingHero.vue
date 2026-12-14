<script setup lang="ts">
import { heroContent } from '../../data/landing'

const trustPoints = heroContent.trustPoints.slice(0, 4)
</script>

<template>
  <section class="relative overflow-hidden border-b border-default bg-default">
    <div
      class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_70%_30%,color-mix(in_oklch,var(--ui-primary)_10%,transparent),transparent_70%)]"
      aria-hidden="true"
    />
    <UContainer class="section-padding pb-10 pt-10 sm:pt-14 lg:pb-16 lg:pt-20">
      <div class="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div class="max-w-2xl">
          <p
            class="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary"
          >
            <span class="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            Trusted local home services marketplace
          </p>

          <h1
            class="mt-5 text-balance text-4xl font-semibold tracking-tight text-highlighted sm:text-5xl lg:text-6xl lg:leading-[1.05]"
          >
            Find a verified local pro for your next home project.
          </h1>

          <p
            class="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted sm:text-lg"
          >
            Post a job, compare clear quotes, and book with confidence.
            Licensed, insured, and background-checked pros — all in one place.
          </p>

          <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <UButton
              :to="heroContent.primaryCta.to"
              :label="heroContent.primaryCta.label"
              :icon="heroContent.primaryCta.icon"
              color="primary"
              size="xl"
              class="justify-center sm:justify-start"
            />
            <UButton
              :to="heroContent.secondaryCta.to"
              :label="heroContent.secondaryCta.label"
              :icon="heroContent.secondaryCta.icon"
              color="neutral"
              variant="outline"
              size="xl"
              class="justify-center sm:justify-start"
            />
          </div>

          <div class="mt-8 flex flex-wrap gap-x-5 gap-y-3">
            <div
              v-for="point in trustPoints"
              :key="point.label"
              class="flex items-center gap-2 text-sm text-muted"
            >
              <UIcon
                :name="point.icon"
                class="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>{{ point.label }}</span>
            </div>
          </div>
        </div>

        <div class="relative">
          <div
            class="overflow-hidden rounded-2xl border border-default bg-muted/20 shadow-sm"
          >
            <NuxtImg
              :src="heroContent.image"
              :alt="heroContent.imageAlt"
              width="1400"
              height="1100"
              sizes="sm:100vw lg:50vw"
              class="aspect-4/3 w-full object-cover sm:aspect-5/4 lg:aspect-4/3"
              loading="eager"
              fetchpriority="high"
              preload
            />
          </div>
          <div
            class="mt-4 grid grid-cols-3 gap-3 sm:absolute sm:-bottom-5 sm:left-4 sm:right-4 sm:mt-0"
          >
            <div
              class="rounded-xl border border-default bg-default/95 p-3 shadow-sm backdrop-blur sm:p-4"
            >
              <p
                class="text-lg font-semibold tracking-tight text-highlighted sm:text-xl"
              >
                Clear
              </p>
              <p class="mt-0.5 text-xs text-muted sm:text-sm">
                Side-by-side quotes
              </p>
            </div>
            <div
              class="rounded-xl border border-default bg-default/95 p-3 shadow-sm backdrop-blur sm:p-4"
            >
              <p
                class="text-lg font-semibold tracking-tight text-highlighted sm:text-xl"
              >
                Verified
              </p>
              <p class="mt-0.5 text-xs text-muted sm:text-sm">
                Checked local pros
              </p>
            </div>
            <div
              class="rounded-xl border border-default bg-default/95 p-3 shadow-sm backdrop-blur sm:p-4"
            >
              <p
                class="text-lg font-semibold tracking-tight text-highlighted sm:text-xl"
              >
                Secure
              </p>
              <p class="mt-0.5 text-xs text-muted sm:text-sm">
                Escrow protection
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-10 border-t border-default pt-6 lg:mt-16">
        <p class="text-xs font-medium uppercase tracking-wider text-muted">
          Popular services
        </p>
        <div class="mt-3 flex flex-wrap gap-2">
          <NuxtLink
            v-for="label in [
              'Plumbing',
              'Electrical',
              'HVAC',
              'Painting',
              'Cleaning',
              'Landscaping',
            ]"
            :key="label"
            :to="`/categories/${label.toLowerCase()}`"
            class="rounded-full border border-default bg-muted/30 px-3 py-1.5 text-sm text-muted transition-colors hover:border-primary/30 hover:text-highlighted"
          >
            {{ label }}
          </NuxtLink>
        </div>
      </div>
    </UContainer>
  </section>
</template>
