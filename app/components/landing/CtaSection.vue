<template>
  <section class="section-padding">
    <UContainer>
      <div class="relative overflow-hidden rounded-2xl border border-default bg-muted/20 px-6 py-10 sm:px-10 sm:py-14">
        <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_80%_20%,color-mix(in_oklch,var(--ui-primary)_12%,transparent),transparent_70%)]" aria-hidden="true" />
        <div class="relative mx-auto max-w-3xl text-center">
          <p class="text-sm font-medium text-primary">Ready when you are</p>
          <h2 class="mt-3 text-balance text-3xl font-semibold tracking-tight text-highlighted sm:text-4xl">
            Your next home project starts here.
          </h2>
          <p class="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted">
            Post a job in minutes or browse verified local pros for repairs, remodeling, and everyday home care.
          </p>
          <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <UButton to="/find-pros" label="Find a Pro" color="primary" size="xl" icon="i-lucide-search" />
            <UButton to="/post-job" label="Post a Job" color="neutral" variant="outline" size="xl" icon="i-lucide-file-text" />
          </div>
        </div>
      </div>
    </UContainer>
  </section>
</template>
