<script setup lang="ts">
import { testimonials } from '../../data/landing'
</script>

<template>
  <section id="testimonials" class="border-b border-default bg-default">
    <UContainer class="section-padding border-x border-default/60">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <LandingSectionHeading
          eyebrow="Homeowner Stories"
          title="Trusted by homeowners who wanted clear quotes."
          description="Real projects scoped once, quoted transparently, and completed with milestone escrow protection."
        />
        <NuxtLink
          to="/for-pros"
          class="inline-flex shrink-0 items-center gap-1.5 self-start font-mono text-xs text-muted transition-colors hover:text-highlighted lg:self-end"
        >
          <span>Are you a service provider?</span>
          <span class="text-primary">Explore For Pros →</span>
        </NuxtLink>
      </div>

      <div class="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div
          v-for="testimonial in testimonials"
          :key="testimonial.name"
          class="flex h-full flex-col justify-between rounded-xl border border-default bg-default p-6 shadow-2xs"
        >
          <div>
            <div class="flex items-center justify-between">
              <span class="rounded-full border border-default bg-muted/30 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted">
                Verified Homeowner
              </span>
              <span class="flex text-primary" role="img" :aria-label="`${testimonial.rating} out of 5 stars`">
                <UIcon v-for="n in testimonial.rating" :key="n" name="i-lucide-star" class="size-3.5 fill-current" aria-hidden="true" />
              </span>
            </div>

            <blockquote class="mt-4 text-sm leading-relaxed text-default/90">
              “{{ testimonial.quote }}”
            </blockquote>
          </div>

          <div class="mt-6 flex items-center gap-3 border-t border-default pt-4">
            <UAvatar :src="testimonial.avatar" :alt="testimonial.alt" size="md" />
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-highlighted">{{ testimonial.name }}</p>
              <p class="truncate text-xs text-muted">{{ testimonial.role }} · {{ testimonial.location }}</p>
            </div>
          </div>
        </div>
      </div>
    </UContainer>
  </section>
</template>
