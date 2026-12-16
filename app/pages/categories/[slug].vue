<script setup lang="ts">
import { categories } from '../../data/landing'

const route = useRoute()
const slug = String(route.params.slug || '')
const category = categories.find((item) => item.slug === slug)

if (!category) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Category not found',
    fatal: true,
  })
}

const related = categories
  .filter((item) => item.slug !== category.slug)
  .slice(0, 3)

const sampleQuoteLines = [
  { label: 'Scoped labor & certified crew', value: 'Itemized' },
  { label: 'Materials & hardware allowance', value: 'Transparent' },
  { label: 'Permits, disposal & cleanup', value: 'Included' },
  { label: 'Milestone escrow protection', value: '100% covered' },
]

useSeoMeta({
  title: `${category.name} pros`,
  description: `Find verified local ${category.name.toLowerCase()} pros. Compare quotes, reviews, insurance, licenses, service areas, and availability. ${category.description}`,
  ogTitle: `${category.name} pros · TheLocalPro`,
  ogDescription: category.description,
  ogImage: category.image,
})

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: `${category.name} services`,
        description: category.description,
        serviceType: category.name,
      }),
    },
  ],
})
</script>

<template>
  <div class="border-b border-default bg-default">
    <section class="relative overflow-hidden border-b border-default">
      <div
        class="attio-grid-bg attio-mask-radial pointer-events-none absolute inset-0 opacity-45"
        aria-hidden="true"
      />
      <UContainer class="relative border-x border-default/60 py-12 md:py-16">
        <div class="grid items-center gap-10 lg:grid-cols-12">
          <div class="lg:col-span-6">
            <NuxtLink
              to="/categories"
              class="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-highlighted"
            >
              <UIcon
                name="i-lucide-arrow-left"
                class="size-3.5"
                aria-hidden="true"
              />
              <span>All categories</span>
            </NuxtLink>
            <h1
              class="mt-4 text-balance text-3xl font-semibold tracking-[-0.03em] text-highlighted sm:text-5xl"
            >
              Verified {{ category.name.toLowerCase() }} pros near you.
            </h1>
            <p
              class="mt-4 text-pretty text-base leading-relaxed text-muted sm:text-lg"
            >
              {{ category.description }}
            </p>
            <div class="mt-7 flex flex-wrap gap-3">
              <UButton
                :to="`/post-job?category=${category.slug}`"
                :label="`Post a ${category.name} job`"
                icon="i-lucide-file-text"
                variant="solid"
                size="lg"
              />
              <UButton
                to="/find-pros"
                label="Browse pros"
                icon="i-lucide-search"
                color="neutral"
                variant="outline"
                size="lg"
                class="bg-default"
              />
            </div>
          </div>

          <div class="lg:col-span-6">
            <div
              class="overflow-hidden rounded-xl border border-default bg-muted/20 shadow-xs"
            >
              <NuxtImg
                :src="category.image"
                :alt="category.imageAlt"
                width="800"
                height="600"
                sizes="sm:100vw lg:50vw"
                class="aspect-4/3 w-full object-cover"
                loading="eager"
                fetchpriority="high"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </UContainer>
    </section>

    <UContainer class="border-x border-default/60 py-12 md:py-16">
      <div class="grid gap-6 lg:grid-cols-12">
        <!-- Checklist -->
        <div
          class="rounded-xl border border-default bg-default p-6 lg:col-span-7"
        >
          <p
            class="font-mono text-[11px] uppercase tracking-wider text-primary"
          >
            Verification Standard
          </p>
          <h2
            class="mt-1 text-xl font-semibold tracking-tight text-highlighted"
          >
            What to check before booking
          </h2>
          <ul class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <li
              v-for="check in [
                'Confirm the pro covers your location',
                'Match scope, timeline, budget, and materials',
                'Check license and insurance badges',
                'Read verified reviews and completed-job proof',
                'Clarify permits, disposal, warranties, and exclusions',
                'Agree on payment milestones and dispute steps',
              ]"
              :key="check"
              class="flex items-start gap-2.5 rounded-lg border border-default bg-muted/20 p-3.5 text-xs leading-relaxed text-default/90"
            >
              <UIcon
                name="i-lucide-check-circle"
                class="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>{{ check }}</span>
            </li>
          </ul>
        </div>

        <!-- Sample Itemized Quote Card -->
        <div
          class="flex flex-col justify-between rounded-xl border border-default bg-default p-6 lg:col-span-5"
        >
          <div>
            <div class="flex items-center justify-between">
              <p
                class="font-mono text-[11px] uppercase tracking-wider text-muted"
              >
                Quote Structure
              </p>
              <span
                class="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-700 dark:text-emerald-300"
              >
                Standardized
              </span>
            </div>
            <h2
              class="mt-1 text-xl font-semibold tracking-tight text-highlighted"
            >
              Clear, comparable proposals
            </h2>
            <p class="mt-2 text-xs leading-relaxed text-muted">
              Every {{ category.name.toLowerCase() }} quote on TheLocalPro
              follows the same itemized schema so you can compare
              apples-to-apples.
            </p>

            <div
              class="mt-5 divide-y divide-default rounded-lg border border-default"
            >
              <div
                v-for="line in sampleQuoteLines"
                :key="line.label"
                class="flex items-center justify-between px-3.5 py-2.5 text-xs"
              >
                <span class="text-muted">{{ line.label }}</span>
                <span class="font-mono font-medium text-highlighted">{{
                  line.value
                }}</span>
              </div>
            </div>
          </div>

          <UButton
            :to="`/post-job?category=${category.slug}`"
            label="Get quotes for your project"
            icon="i-lucide-arrow-right"
            trailing
            variant="solid"
            block
            class="mt-6"
          />
        </div>
      </div>

      <!-- Related Categories -->
      <section class="mt-14">
        <h2 class="text-xl font-semibold tracking-tight text-highlighted">
          Related categories
        </h2>
        <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <LandingCategoryCard
            v-for="item in related"
            :key="item.slug"
            :category="item"
          />
        </div>
      </section>
    </UContainer>
  </div>
</template>
