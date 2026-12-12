<script setup lang="ts">
import { proTestimonials, testimonials } from '../../data/landing'

const homeownerTestimonials = testimonials
</script>

<template>
  <section id="testimonials" class="section-padding border-t border-default">
    <UContainer>
      <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <LandingSectionHeading
          eyebrow="Customer stories"
          title="People who got unstuck."
          description="What homeowners and trade pros say about finding, booking, and paying."
        />
        <UBadge color="neutral" variant="subtle" class="shrink-0" icon="i-lucide-flask-conical">
          Sample testimonials for design preview
        </UBadge>
      </div>

      <div class="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <UCard
          v-for="testimonial in homeownerTestimonials"
          :key="testimonial.name"
          class="panel-highlight h-full"
          :ui="{ root: 'bg-elevated', body: 'p-6 sm:p-6' }"
        >
          <div class="flex items-center justify-between">
            <UBadge color="neutral" variant="subtle" size="xs">Homeowner</UBadge>
            <span class="flex text-primary" role="img" :aria-label="`${testimonial.rating} out of 5 stars`">
              <UIcon v-for="n in testimonial.rating" :key="n" name="i-lucide-star" class="size-3.5 fill-current" aria-hidden="true" />
            </span>
          </div>

          <blockquote class="mt-4 text-sm leading-relaxed text-muted">
            “{{ testimonial.quote }}”
          </blockquote>

          <div class="mt-5 flex items-center gap-3 border-t border-default pt-4">
            <UAvatar :src="testimonial.avatar" :alt="testimonial.alt" size="md" />
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-highlighted">{{ testimonial.name }}</p>
              <p class="truncate text-xs text-muted">{{ testimonial.role }} · {{ testimonial.location }}</p>
            </div>
          </div>
        </UCard>
      </div>

      <div class="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <UCard
          v-for="testimonial in proTestimonials"
          :key="testimonial.name"
          class="panel-highlight h-full"
          :ui="{ root: 'bg-elevated', body: 'p-6 sm:p-6' }"
        >
          <UBadge color="primary" variant="subtle" size="xs" icon="i-lucide-badge-check">Pro</UBadge>
          <blockquote class="mt-4 text-sm leading-relaxed text-muted">
            “{{ testimonial.quote }}”
          </blockquote>
          <div class="mt-5 flex items-center gap-3 border-t border-default pt-4">
            <UAvatar :src="testimonial.avatar" :alt="testimonial.alt" size="md" />
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-highlighted">{{ testimonial.name }}</p>
              <p class="truncate text-xs text-muted">{{ testimonial.role }} · {{ testimonial.location }}</p>
            </div>
          </div>
        </UCard>
      </div>
    </UContainer>
  </section>
</template>
