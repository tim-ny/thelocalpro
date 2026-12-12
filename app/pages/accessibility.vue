<script setup lang="ts">
import { siteConfig } from '../data/landing'

useSeoMeta({
  title: 'Accessibility',
  description: 'TheLocalPro accessibility commitments and feedback.',
})

const commitments = [
  {
    icon: 'i-lucide-keyboard',
    title: 'Keyboard-friendly navigation',
    description: 'Interactive controls are built to work from a keyboard, with visible focus states.',
  },
  {
    icon: 'i-lucide-eye',
    title: 'Readable contrast and clear hierarchy',
    description: 'Semantic color tokens, meaningful headings, readable type, and responsive layouts in light and dark.',
  },
  {
    icon: 'i-lucide-message-circle',
    title: 'Labeled forms and helpful errors',
    description: 'Form fields include labels, required markers, validation messages, and autocomplete hints.',
  },
  {
    icon: 'i-lucide-image',
    title: 'Alternative text and captions',
    description: 'Meaningful images include alt text; video and review media will include captions where possible.',
  },
  {
    icon: 'i-lucide-sparkles',
    title: 'Reduced motion respected',
    description: 'Subtle motion is optional; reduced-motion preferences disable non-essential animation.',
  },
  {
    icon: 'i-lucide-globe',
    title: 'Responsive and semantic structure',
    description: 'Mobile-first layouts, landmarks, skip links, and semantic HTML for screen readers.',
  },
]
</script>

<template>
  <UContainer class="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
    <div class="max-w-2xl">
      <p class="mb-3 text-sm font-medium text-primary">Inclusive by design</p>
      <h1 class="text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">Accessibility at TheLocalPro</h1>
      <p class="mt-4 text-base leading-relaxed text-muted">
        We want every homeowner, property manager, and service provider to use TheLocalPro. We design and test for
        keyboard access, screen-reader structure, readable contrast, responsive layouts, and reduced motion.
      </p>
    </div>

    <section class="mt-10" aria-labelledby="commitments">
      <h2 id="commitments" class="text-xl font-semibold text-highlighted">What we build for</h2>
      <ul class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <li v-for="item in commitments" :key="item.title" class="rounded-md border border-default bg-elevated p-5">
          <div class="flex items-start gap-3">
            <span class="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              <UIcon :name="item.icon" class="size-4.5" aria-hidden="true" />
            </span>
            <div>
              <h3 class="text-sm font-semibold text-highlighted">{{ item.title }}</h3>
              <p class="mt-1.5 text-sm leading-relaxed text-muted">{{ item.description }}</p>
            </div>
          </div>
        </li>
      </ul>
    </section>

    <section class="mt-10 rounded-md border border-default bg-muted/50 p-6" aria-labelledby="feedback">
      <h2 id="feedback" class="text-xl font-semibold text-highlighted">Found a barrier?</h2>
      <p class="mt-3 text-sm leading-relaxed text-muted">
        Tell us what happened, which page or flow you used, your browser or assistive technology, and what you expected.
        We want to fix accessibility issues, not treat them as edge cases.
      </p>
      <div class="mt-5 flex flex-col gap-3 sm:flex-row">
        <UButton
          :to="`mailto:${siteConfig.supportEmail}?subject=Accessibility%20feedback`"
          label="Email accessibility feedback"
          icon="i-lucide-mail"
          color="primary"
        />
        <UButton to="/support" label="Contact support" color="neutral" variant="outline" />
      </div>
    </section>

    <p class="mt-8 text-xs text-muted">
      Accessibility conformance will be reviewed with real assistive technology before public launch. This page describes
      our approach, not a certified compliance claim.
    </p>
  </UContainer>
</template>
